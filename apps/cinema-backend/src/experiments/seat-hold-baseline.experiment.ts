/**
 * Thí nghiệm mốc so sánh cho thách thức C1 (báo cáo v5, Bảng 4.3).
 *
 * Chạy: npm run experiment:seat-hold   (cần Postgres + Redis như integration test).
 * Không nằm trong CI: đây là phép đo, không phải test hồi quy.
 *
 * 4 cấu hình giữ ghế, mỗi cấu hình 10 lượt × 50 yêu cầu đồng thời cho CÙNG một ghế:
 *   naive    – đọc trạng thái ghế rồi ghi, không khóa (cách làm "ngây thơ")
 *   db-only  – chỉ câu lệnh ghi có điều kiện trong PostgreSQL (tryHold thật)
 *   redis    – chỉ khóa Redis SET NX PX, ghi DB không điều kiện
 *   proposed – khóa Redis + ghi có điều kiện (giải pháp của hệ thống)
 * Kịch bản "Redis mất khóa": A đã giữ ghế ở cả hai lớp, khóa Redis bị xóa (như Redis khởi động lại),
 * rồi 50 khách khác cùng giữ ghế đó.
 *
 * Khóa Redis dùng tiền tố riêng `experiment:` nên không đụng dữ liệu của hệ thống đang chạy.
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DataSource } from 'typeorm';
import { Redis } from 'ioredis';

import { createIntegrationDataSource } from '#src/test-utils/integration-db.js';
import { ShowtimeSeat } from '#modules/showtimes/domain/entities/showtime-seat.entity.js';
import { ShowtimeSeatStatus } from '#modules/showtimes/domain/enums/showtime-seat-status.js';
import { TypeOrmShowtimeSeatRepository } from '#modules/showtimes/infrastructure/persistence/typeorm-showtime-seat.repository.js';

const RUNS = 10;
const CONCURRENT = 50;
const SHOWTIME = '1';
const HOLD_MS = 11 * 60 * 1000;
const OUT = process.env.EXPERIMENT_OUT ?? '../../report/v5/data/seat-hold-baseline.json';

type Config = 'naive' | 'db-only' | 'redis' | 'proposed';

interface RunResult {
  successes: number; // số yêu cầu được báo "giữ ghế thành công"
  dbWrites: number; // số yêu cầu đi tới bước ghi DB
  ms: number; // thời gian từ lúc bắn 50 yêu cầu tới khi tất cả xong
}

const lockKey = (seat: string) => `experiment:lock:showtime:${SHOWTIME}:seat:${seat}`;

describe('Thí nghiệm mốc so sánh – giữ ghế khi tranh chấp (C1)', () => {
  let ds: DataSource;
  let repo: TypeOrmShowtimeSeatRepository;
  let redis: Redis;
  const results: Record<string, RunResult[]> = {};

  beforeAll(async () => {
    ds = await createIntegrationDataSource();
    repo = new TypeOrmShowtimeSeatRepository(ds.getRepository(ShowtimeSeat));
    redis = new Redis({
      host: process.env.REDIS_HOST ?? '127.0.0.1',
      port: Number(process.env.REDIS_PORT ?? 6379),
      password: process.env.REDIS_PASSWORD || undefined,
      lazyConnect: false,
    });
  });

  afterAll(async () => {
    if (redis) {
      const keys = await redis.keys('experiment:*');
      if (keys.length) await redis.del(...keys);
      await redis.quit();
    }
    await ds?.destroy();
    if (Object.keys(results).length === 0) return; // không đo được gì (thiếu Postgres/Redis)

    mkdirSync(dirname(OUT), { recursive: true });
    writeFileSync(
      OUT,
      JSON.stringify({ date: new Date().toISOString(), runs: RUNS, concurrent: CONCURRENT, results }, null, 2),
    );
    console.table(
      Object.fromEntries(
        Object.entries(results).map(([name, rs]) => {
          const succ = rs.map((r) => r.successes);
          const ms = rs.map((r) => r.ms).sort((a, b) => a - b);
          return [
            name,
            {
              'holds/run (min–max)': `${Math.min(...succ)}–${Math.max(...succ)}`,
              'avg holds': +(succ.reduce((a, b) => a + b, 0) / rs.length).toFixed(1),
              'runs >1 holder': `${rs.filter((r) => r.successes > 1).length}/${rs.length}`,
              'DB writes/run': +(rs.reduce((a, r) => a + r.dbWrites, 0) / rs.length).toFixed(1),
              'median ms': ms[Math.floor(ms.length / 2)],
            },
          ];
        }),
      ),
    );
  });

  // ── các cách giữ ghế ─────────────────────────────────────────────

  /** Đọc rồi ghi: kiểm tra và ghi là hai bước tách rời (lỗi race condition kinh điển). */
  async function naiveHold(seat: string, user: string, now: Date, stats: RunResult) {
    const rows: { status: string; hold_expires_at: Date | null }[] = await ds.query(
      'SELECT status, hold_expires_at FROM showtime_seats WHERE showtime_id = $1 AND seat_id = $2',
      [SHOWTIME, seat],
    );
    const free =
      rows.length === 0 ||
      rows[0].status === ShowtimeSeatStatus.AVAILABLE ||
      (rows[0].hold_expires_at !== null && rows[0].hold_expires_at <= now);
    if (!free) return false;
    stats.dbWrites++;
    await ds.query(
      `INSERT INTO showtime_seats (showtime_id, seat_id, status, user_id, hold_expires_at, order_code)
       VALUES ($1, $2, $3, $4, $5, NULL)
       ON CONFLICT (showtime_id, seat_id) DO UPDATE
         SET status = EXCLUDED.status, user_id = EXCLUDED.user_id, hold_expires_at = EXCLUDED.hold_expires_at`,
      [SHOWTIME, seat, ShowtimeSeatStatus.HOLDING, user, new Date(now.getTime() + HOLD_MS)],
    );
    return true;
  }

  async function dbOnlyHold(seat: string, user: string, now: Date, stats: RunResult) {
    stats.dbWrites++;
    return repo.tryHold(SHOWTIME, [seat], user, new Date(now.getTime() + HOLD_MS), now);
  }

  /** Chỉ Redis: ai lấy được khóa thì ghi DB không điều kiện. */
  async function redisOnlyHold(seat: string, user: string, now: Date, stats: RunResult) {
    const ok = await redis.set(lockKey(seat), user, 'PX', HOLD_MS, 'NX');
    if (ok !== 'OK') return false;
    stats.dbWrites++;
    await ds.query(
      `INSERT INTO showtime_seats (showtime_id, seat_id, status, user_id, hold_expires_at, order_code)
       VALUES ($1, $2, $3, $4, $5, NULL)
       ON CONFLICT (showtime_id, seat_id) DO UPDATE
         SET status = EXCLUDED.status, user_id = EXCLUDED.user_id, hold_expires_at = EXCLUDED.hold_expires_at`,
      [SHOWTIME, seat, ShowtimeSeatStatus.HOLDING, user, new Date(now.getTime() + HOLD_MS)],
    );
    return true;
  }

  /** Giải pháp của hệ thống: Redis loại nhanh, PostgreSQL quyết định. */
  async function proposedHold(seat: string, user: string, now: Date, stats: RunResult) {
    const ok = await redis.set(lockKey(seat), user, 'PX', HOLD_MS, 'NX');
    if (ok !== 'OK') return false;
    stats.dbWrites++;
    const held = await repo.tryHold(SHOWTIME, [seat], user, new Date(now.getTime() + HOLD_MS), now);
    if (!held) {
      // nhả khóa nếu còn là của mình (cùng logic owner-check của hệ thống)
      const owner = await redis.get(lockKey(seat));
      if (owner === user) await redis.del(lockKey(seat));
    }
    return held;
  }

  const HOLD: Record<Config, typeof naiveHold> = {
    naive: naiveHold,
    'db-only': dbOnlyHold,
    redis: redisOnlyHold,
    proposed: proposedHold,
  };

  async function contend(config: Config, seat: string, firstUser = 1000): Promise<RunResult> {
    const stats: RunResult = { successes: 0, dbWrites: 0, ms: 0 };
    const now = new Date();
    const t0 = performance.now();
    const outcomes = await Promise.all(
      Array.from({ length: CONCURRENT }, (_, i) => HOLD[config](seat, String(firstUser + i), now, stats)),
    );
    stats.ms = Math.round(performance.now() - t0);
    stats.successes = outcomes.filter(Boolean).length;
    return stats;
  }

  // ── kịch bản 1: 50 yêu cầu tranh một ghế trống ───────────────────

  for (const config of ['naive', 'db-only', 'redis', 'proposed'] as Config[]) {
    it(`[${config}] ${RUNS} lượt × ${CONCURRENT} yêu cầu cho một ghế trống`, async () => {
      results[config] = [];
      for (let run = 0; run < RUNS; run++) {
        const seat = String(10_000 + run); // mỗi lượt một ghế mới
        await ds.query('TRUNCATE showtime_seats');
        await redis.del(lockKey(seat));
        results[config].push(await contend(config, seat));
      }
      if (config !== 'naive') {
        // các cấu hình có khóa phải cho đúng 1 người giữ ghế
        expect(results[config].every((r) => r.successes === 1)).toBe(true);
      }
    });
  }

  // ── kịch bản 2: Redis mất khóa khi A đang giữ ghế ────────────────

  for (const config of ['redis', 'proposed'] as Config[]) {
    it(`[${config}] Redis mất khóa: A đang giữ ghế, 50 khách khác cùng giữ`, async () => {
      const name = `${config} + Redis lost locks`;
      results[name] = [];
      for (let run = 0; run < RUNS; run++) {
        const seat = String(20_000 + run);
        await ds.query('TRUNCATE showtime_seats');
        await redis.del(lockKey(seat));
        const a: RunResult = { successes: 0, dbWrites: 0, ms: 0 };
        expect(await HOLD[config](seat, '1', new Date(), a)).toBe(true); // A giữ ghế ở cả hai lớp
        await redis.del(lockKey(seat)); // Redis khởi động lại, mất khóa
        const r = await contend(config, seat);
        r.successes += 1; // tính cả A: số người đang tin rằng mình giữ ghế
        results[name].push(r);
      }
      if (config === 'proposed') {
        expect(results[name].every((r) => r.successes === 1)).toBe(true);
      }
    });
  }
});
