import type { PublicPromotion } from "../types/promotion.type";

const vnd = (n: number) => `${Number(n).toLocaleString("vi-VN")}đ`;

/** "Giảm 20%" / "Giảm 20% (tối đa 50.000đ)" / "Giảm 20.000đ" */
export function describeDiscount(p: PublicPromotion): string {
  if (p.discountType === "PERCENTAGE") {
    const cap = p.maxDiscountAmount ? ` (tối đa ${vnd(p.maxDiscountAmount)})` : "";
    return `Giảm ${Number(p.discountValue)}%${cap}`;
  }
  return `Giảm ${vnd(p.discountValue)}`;
}

export function describeCondition(p: PublicPromotion): string {
  return Number(p.minOrderAmount) > 0
    ? `Áp dụng cho đơn từ ${vnd(p.minOrderAmount)}. Nhập mã ở bước thanh toán.`
    : "Áp dụng cho mọi đơn hàng. Nhập mã ở bước thanh toán.";
}
