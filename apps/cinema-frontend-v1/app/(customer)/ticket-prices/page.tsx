"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import {
  DAY_TYPE_LABEL,
  groupPriceRules,
  hhmm,
  seatPrice,
  type PriceRuleItem,
  type SeatTypeItem,
} from "@/features/showtimes/utils/price-table";

const vnd = (n: number) => `${n.toLocaleString("vi-VN")}đ`;

export default function TicketPricesPage() {
  const rules = useQuery({
    queryKey: ["price-rules", "public"],
    queryFn: () => apiClient.get<PriceRuleItem[]>("/price-rules?limit=100"),
  });
  const seatTypes = useQuery({
    queryKey: ["seat-types", "public"],
    queryFn: async () =>
      (await apiClient.get<SeatTypeItem[]>("/seat-types")).sort(
        (a, b) => a.displayOrder - b.displayOrder,
      ),
  });

  const loading = rules.isPending || seatTypes.isPending;
  const failed = rules.error ?? seatTypes.error;
  const groups = rules.data ? groupPriceRules(rules.data) : [];
  const seats = seatTypes.data ?? [];

  return (
    <div className="min-h-screen bg-[#080C15] pb-20 text-white">
      <div className="mx-auto max-w-5xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
        <div className="border-b border-[#1F2937] pb-6">
          <h1 className="text-2xl font-black uppercase tracking-tight text-white sm:text-3xl">
            Bảng giá vé
          </h1>
          <p className="mt-1 text-xs text-[#9CA3AF] sm:text-sm">
            Giá áp dụng chung cho các cụm rạp, tính theo định dạng chiếu, ngày
            chiếu, khung giờ bắt đầu suất chiếu và loại ghế. Đây cũng là giá
            hệ thống dùng khi bạn đặt vé.
          </p>
        </div>

        {loading ? (
          <p className="py-16 text-center text-sm text-[#9CA3AF]">Đang tải bảng giá…</p>
        ) : failed ? (
          <p className="py-16 text-center text-sm text-red-400">{failed.message}</p>
        ) : groups.length === 0 ? (
          <p className="py-16 text-center text-sm text-[#9CA3AF]">Chưa có bảng giá.</p>
        ) : (
          groups.map((g) => (
            <section key={g.projectionType} className="space-y-3">
              <h2 className="text-lg font-black uppercase text-[#EF4444]">
                Phim {g.projectionType}
              </h2>
              <div className="overflow-x-auto rounded-xl border border-[#1F2937]">
                <table className="w-full min-w-140 text-sm">
                  <thead className="bg-[#0B0F19] text-left text-xs uppercase tracking-wide text-[#6B7280]">
                    <tr>
                      <th className="px-4 py-3">Ngày</th>
                      <th className="px-4 py-3">Khung giờ</th>
                      {seats.map((s) => (
                        <th key={s.id} className="px-4 py-3 text-right">
                          {s.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1F2937] bg-[#111827]">
                    {g.rules.map((r) => (
                      <tr key={r.id}>
                        <td className="px-4 py-3 text-[#D1D5DB]">
                          {DAY_TYPE_LABEL[r.dayType] ?? r.dayType}
                        </td>
                        <td className="px-4 py-3 text-[#9CA3AF]">
                          {hhmm(r.startTime)} – {hhmm(r.endTime)}
                        </td>
                        {seats.map((s) => (
                          <td key={s.id} className="px-4 py-3 text-right font-bold text-[#F59E0B]">
                            {vnd(seatPrice(r.basePrice, s))}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))
        )}

        <div className="space-y-3 rounded-2xl border border-[#1F2937] bg-[#111827] p-6">
          <div className="flex items-center gap-2 text-sm font-bold">
            <ShieldCheck size={18} className="text-[#10B981]" />
            Quy định đặt vé
          </div>
          <ul className="list-disc space-y-1.5 pl-5 text-xs text-[#9CA3AF]">
            <li>Ghế được giữ cho bạn trong thời gian thanh toán; quá hạn ghế tự được nhả cho khách khác.</li>
            <li>Mã giảm giá nhập ở bước thanh toán, mỗi đơn dùng một mã.</li>
            <li>Một số suất chiếu có thể được rạp điều chỉnh giá riêng; giá chính xác hiển thị khi chọn ghế.</li>
          </ul>
          <Link
            href="/movies"
            className="inline-block rounded-lg bg-[#EF4444] px-5 py-2.5 text-xs font-bold uppercase text-white hover:bg-[#F87171]"
          >
            Đặt vé ngay
          </Link>
        </div>
      </div>
    </div>
  );
}
