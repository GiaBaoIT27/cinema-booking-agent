"use client";

import {
  VoucherCard,
  usePublicPromotions,
} from "@/features/promotions/components/voucher-card";

export default function PromotionsPage() {
  const { data, isPending, isError, error, refetch } = usePublicPromotions(50);

  return (
    <div className="min-h-screen bg-[#080C15] pb-20 text-white">
      <div className="mx-auto max-w-5xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
        <div className="border-b border-[#1F2937] pb-6">
          <h1 className="text-2xl font-black uppercase tracking-tight text-white sm:text-3xl">
            Mã giảm giá
          </h1>
          <p className="mt-1 text-xs text-[#9CA3AF] sm:text-sm">
            Các mã đang áp dụng. Bấm vào mã để sao chép, rồi nhập ở bước thanh
            toán khi đặt vé.
          </p>
        </div>

        {isPending ? (
          <p className="py-16 text-center text-sm text-[#9CA3AF]">
            Đang tải mã giảm giá…
          </p>
        ) : isError ? (
          <div className="space-y-3 py-16 text-center">
            <p className="text-sm text-red-400">{error.message}</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-lg border border-[#1F2937] px-4 py-2 text-xs font-bold hover:bg-[#1F2937]"
            >
              Thử lại
            </button>
          </div>
        ) : data.length === 0 ? (
          <p className="py-16 text-center text-sm text-[#9CA3AF]">
            Hiện chưa có mã giảm giá nào đang áp dụng.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.map((promo) => (
              <VoucherCard key={promo.id} promo={promo} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
