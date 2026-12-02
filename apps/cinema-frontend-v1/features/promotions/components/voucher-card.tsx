"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Calendar, Check, Copy, Tag } from "lucide-react";
import { promotionService } from "../services/promotion.service";
import type { PublicPromotion } from "../types/promotion.type";
import { describeDiscount, describeCondition } from "../utils/describe-promotion";

export function usePublicPromotions(limit = 20) {
  return useQuery({
    queryKey: ["promotions", "public", limit] as const,
    queryFn: () => promotionService.getPublicPromotions(limit),
    staleTime: 60_000,
  });
}

export function VoucherCard({ promo }: { promo: PublicPromotion }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(promo.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // trình duyệt chặn clipboard: khách vẫn đọc được mã trên thẻ
    }
  };

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-[#1F2937] bg-[#111827] p-6 shadow-lg transition hover:border-[#EF4444]/40">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EF4444]/10 text-[#EF4444]">
            <Tag size={20} />
          </div>
          <button
            type="button"
            onClick={copy}
            title="Sao chép mã"
            className="flex items-center gap-1.5 rounded bg-[#1F2937] px-2.5 py-1 font-mono text-[12px] font-bold text-white hover:bg-[#374151]"
          >
            {promo.code}
            {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
          </button>
        </div>
        <h3 className="text-lg font-black text-[#10B981]">
          {describeDiscount(promo)}
        </h3>
        <p className="text-xs text-[#9CA3AF]">{describeCondition(promo)}</p>
        <div className="flex items-center gap-1.5 border-t border-[#1F2937] pt-3 text-[11px] text-[#6B7280]">
          <Calendar size={13} />
          <span>
            Hạn dùng: {new Date(promo.endDate).toLocaleDateString("vi-VN")}
          </span>
        </div>
      </div>

      <Link
        href="/movies"
        className="mt-6 block rounded-lg bg-[#EF4444] py-2.5 text-center text-xs font-bold text-white transition hover:bg-[#F87171]"
      >
        Đặt vé và dùng mã
      </Link>
    </div>
  );
}
