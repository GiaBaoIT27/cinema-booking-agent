import { describe, expect, it } from "vitest";
import type { PublicPromotion } from "../types/promotion.type";
import { describeCondition, describeDiscount } from "./describe-promotion";

const promo = (over: Partial<PublicPromotion>): PublicPromotion => ({
  id: 1,
  code: "X",
  discountType: "PERCENTAGE",
  discountValue: 20,
  maxDiscountAmount: null,
  minOrderAmount: 0,
  startDate: "2026-12-01T00:00:00Z",
  endDate: "2026-12-31T00:00:00Z",
  ...over,
});

describe("describe-promotion", () => {
  it("mô tả mức giảm theo % và theo số tiền", () => {
    expect(describeDiscount(promo({}))).toBe("Giảm 20%");
    expect(describeDiscount(promo({ maxDiscountAmount: 50000 }))).toBe(
      "Giảm 20% (tối đa 50.000đ)",
    );
    expect(
      describeDiscount(promo({ discountType: "FIXED_AMOUNT", discountValue: 20000 })),
    ).toBe("Giảm 20.000đ");
  });

  it("nêu điều kiện giá trị đơn tối thiểu", () => {
    expect(describeCondition(promo({}))).toContain("mọi đơn hàng");
    expect(describeCondition(promo({ minOrderAmount: 100000 }))).toContain("100.000đ");
  });
});
