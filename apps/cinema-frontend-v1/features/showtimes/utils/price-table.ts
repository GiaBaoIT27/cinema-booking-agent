/** Quy tắc giá (GET /price-rules) – phần trang "Giá vé" cần */
export interface PriceRuleItem {
  id: string;
  cineplexId: string | null;
  projectionType: string;
  dayType: "WEEKDAY" | "WEEKEND" | "HOLIDAY";
  startTime: string; // "09:00:00"
  endTime: string;
  basePrice: number;
}

/** Loại ghế (GET /seat-types) – phần trang "Giá vé" cần */
export interface SeatTypeItem {
  id: string;
  code: string;
  name: string;
  priceMultiplier: number;
  surchargeAmount: number;
  displayOrder: number;
}

export const DAY_TYPE_LABEL: Record<string, string> = {
  WEEKDAY: "Thứ 2 – Thứ 6",
  WEEKEND: "Thứ 7, Chủ nhật",
  HOLIDAY: "Ngày lễ",
};

/** Cùng công thức với backend (PriceCalculationService): round(base × hệ số + phụ thu) */
export function seatPrice(basePrice: number, seat: SeatTypeItem): number {
  return Math.round(
    Number(basePrice) * Number(seat.priceMultiplier ?? 1) +
      Number(seat.surchargeAmount ?? 0),
  );
}

export const hhmm = (t: string) => t.slice(0, 5);

export interface PriceGroup {
  projectionType: string;
  rules: PriceRuleItem[];
}

/**
 * Bảng giá chung toàn hệ thống (cineplexId = null), nhóm theo định dạng chiếu,
 * trong mỗi nhóm sắp theo loại ngày rồi giờ bắt đầu.
 */
export function groupPriceRules(rules: PriceRuleItem[]): PriceGroup[] {
  const dayOrder = ["WEEKDAY", "WEEKEND", "HOLIDAY"];
  const groups = new Map<string, PriceRuleItem[]>();
  for (const r of rules) {
    if (r.cineplexId !== null) continue;
    const list = groups.get(r.projectionType) ?? [];
    list.push(r);
    groups.set(r.projectionType, list);
  }
  return [...groups.entries()].map(([projectionType, list]) => ({
    projectionType,
    rules: list.sort(
      (a, b) =>
        dayOrder.indexOf(a.dayType) - dayOrder.indexOf(b.dayType) ||
        a.startTime.localeCompare(b.startTime),
    ),
  }));
}
