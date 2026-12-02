/** Body kiểm tra voucher (khớp PromotionsService.validateAndCalculate ở backend) */
export interface ValidateVoucherPayload {
  code: string;
  orderAmount: number;
}

/** Kết quả kiểm tra voucher */
export interface VoucherValidation {
  discountAmount: number;
}

/** Phần tử của GET /promotions/public (mã đang chạy, còn lượt dùng) */
export interface PublicPromotion {
  id: number;
  code: string;
  discountType: "PERCENTAGE" | "FIXED_AMOUNT";
  discountValue: number;
  maxDiscountAmount: number | null;
  minOrderAmount: number;
  startDate: string;
  endDate: string;
}
