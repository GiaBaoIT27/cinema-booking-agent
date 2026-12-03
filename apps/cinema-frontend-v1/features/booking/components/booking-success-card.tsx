"use client";

import { useState } from "react";
import { CheckCircle2, Download } from "lucide-react";
import { TicketQr, useQrDataUrl } from "@/features/orders/components/ticket-qr";

export interface SuccessTicket {
  id: number;
  ticketCode: string;
  price: number;
  seatId?: number;
}

interface BookingSuccessCardProps {
  orderCode: string;
  tickets: SuccessTicket[];
  finalAmount: number;
  /** seatId → nhãn ghế ("A1", "H7-H8") */
  seatLabels?: Map<number, string>;
}

export function BookingSuccessCard({
  orderCode,
  tickets,
  finalAmount,
  seatLabels,
}: BookingSuccessCardProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = tickets[Math.min(activeIndex, tickets.length - 1)];
  const downloadUrl = useQrDataUrl(active?.ticketCode ?? orderCode, 600);

  const seatOf = (t: SuccessTicket) =>
    t.seatId !== undefined ? seatLabels?.get(t.seatId) : undefined;

  return (
    <div className="mx-auto max-w-xl space-y-6 text-center">
      <div className="space-y-2">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#22C55E]/10 text-[#22C55E]">
          <CheckCircle2 size={36} />
        </div>
        <h1 className="text-xl font-black uppercase tracking-tight text-white sm:text-2xl">
          Đặt vé thành công!
        </h1>
        <p className="text-xs text-[#9CA3AF] sm:text-sm">
          Mã đơn hàng: <strong className="text-white">{orderCode}</strong> ·
          Tổng thanh toán:{" "}
          <strong className="text-[#F59E0B]">
            {finalAmount.toLocaleString("vi-VN")} đ
          </strong>
        </p>
      </div>

      <div className="flex flex-col items-center space-y-4 pt-2">
        {tickets.length > 1 && (
          <div className="flex flex-wrap justify-center gap-2">
            {tickets.map((t, i) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveIndex(i)}
                className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
                  i === activeIndex
                    ? "border-[#EF4444] bg-[#EF4444]/10 text-white"
                    : "border-[#1F2937] text-[#9CA3AF]"
                }`}
              >
                {seatOf(t) ? `Ghế ${seatOf(t)}` : `Vé ${i + 1}`}
              </button>
            ))}
          </div>
        )}

        {active && (
          <TicketQr
            code={active.ticketCode}
            caption={seatOf(active) ? `Ghế ${seatOf(active)}` : undefined}
            size={220}
          />
        )}

        {downloadUrl && active && (
          <a
            href={downloadUrl}
            download={`ve-${active.ticketCode.toLowerCase()}.png`}
            className="inline-flex items-center gap-2 rounded-lg border border-[#1F2937] bg-[#111827] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1F2937]"
          >
            <Download size={15} />
            <span>Lưu mã QR</span>
          </a>
        )}

        <p className="max-w-md text-[11px] leading-relaxed text-[#9CA3AF]">
          Đưa mã QR này cho nhân viên soát vé tại cửa phòng chiếu. Vé cũng được
          lưu trong mục &quot;Vé của tôi&quot;.
        </p>
      </div>

      <div className="space-y-3 rounded-xl border border-[#1F2937] bg-[#111827] p-5 text-left">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-white">
          Lưu ý
        </h3>
        <ul className="space-y-2 text-[11px] leading-relaxed text-[#9CA3AF]">
          <li>• Vui lòng có mặt tại rạp trước giờ chiếu ít nhất 15 phút.</li>
          <li>• Mang theo giấy tờ tùy thân nếu phim có giới hạn độ tuổi.</li>
        </ul>
      </div>
    </div>
  );
}
