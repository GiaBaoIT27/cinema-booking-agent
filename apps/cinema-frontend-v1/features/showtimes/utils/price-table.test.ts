import { describe, expect, it } from "vitest";
import { groupPriceRules, seatPrice, type PriceRuleItem } from "./price-table";

const rule = (over: Partial<PriceRuleItem>): PriceRuleItem => ({
  id: "1",
  cineplexId: null,
  projectionType: "2D",
  dayType: "WEEKDAY",
  startTime: "09:00:00",
  endTime: "12:00:00",
  basePrice: 65000,
  ...over,
});

describe("price-table", () => {
  it("giá ghế = round(giá gốc × hệ số + phụ thu) như backend", () => {
    const vip = { id: "2", code: "VIP", name: "VIP", priceMultiplier: 1.2, surchargeAmount: 10000, displayOrder: 2 };
    expect(seatPrice(65000, vip)).toBe(88000);
  });

  it("chỉ lấy bảng giá chung, nhóm theo định dạng và sắp theo ngày rồi giờ", () => {
    const groups = groupPriceRules([
      rule({ id: "a", dayType: "WEEKEND", startTime: "09:00:00" }),
      rule({ id: "b", startTime: "18:00:00" }),
      rule({ id: "c", startTime: "09:00:00" }),
      rule({ id: "d", cineplexId: "5" }),
      rule({ id: "e", projectionType: "3D" }),
    ]);
    expect(groups.map((g) => g.projectionType)).toEqual(["2D", "3D"]);
    expect(groups[0].rules.map((r) => r.id)).toEqual(["c", "b", "a"]);
  });
});
