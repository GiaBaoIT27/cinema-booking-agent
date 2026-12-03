"use client";

import Link from "next/link";
import {
  VoucherCard,
  usePublicPromotions,
} from "@/features/promotions/components/voucher-card";

/** Trang chủ: 3 mã giảm giá đang áp dụng, lấy từ backend */
export function PromoSection() {
  const { data } = usePublicPromotions(3);
  if (!data || data.length === 0) return null;

  return (
    <section className="bg-[#0B0F19] py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-center text-xl font-bold uppercase tracking-wider text-white sm:text-2xl">
          Mã giảm giá đang áp dụng
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((promo) => (
            <VoucherCard key={promo.id} promo={promo} />
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/promotions"
            className="text-xs font-bold uppercase tracking-wide text-[#EF4444] transition hover:text-[#F87171]"
          >
            Xem tất cả mã giảm giá &rarr;
          </Link>
        </div>
      </div>
    </section>
  );
}
