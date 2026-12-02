"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  CalendarClock,
  ChevronDown,
  CreditCard,
  LoaderCircle,
  MapPin,
  Ticket,
  XCircle,
} from "lucide-react";
import { useAuthStore } from "@/stores/use-auth-store";
import { paymentService } from "@/features/payments/services/payment.service";
import { orderService } from "../services/order.service";
import type { OrderListItem } from "../types/order.type";
import {
  myTicketKeys,
  useMyOrders,
  useOrderTickets,
  useShowtimeSummary,
} from "../hooks/use-my-tickets";
import {
  ORDER_FILTERS,
  ORDER_STATUS_CLASS,
  ORDER_STATUS_LABEL,
  formatDateTime,
  formatVnd,
  isPayable,
  matchesFilter,
  type OrderFilter,
} from "../utils/order-status";
import { TicketQr } from "./ticket-qr";

export function MyTicketsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isInitialized, initAuth } = useAuthStore();
  const [filter, setFilter] = useState<OrderFilter>("ALL");

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  useEffect(() => {
    if (isInitialized && !isAuthenticated) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [isInitialized, isAuthenticated, pathname, router]);

  const { data, isPending, isError, error, refetch } = useMyOrders(
    isInitialized && isAuthenticated,
  );
  const orders = useMemo(
    () => (data ?? []).filter((o) => matchesFilter(o, filter)),
    [data, filter],
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex items-center gap-3">
        <Ticket className="text-[#EF4444]" size={26} />
        <h1 className="text-2xl font-black uppercase tracking-tight">
          Vé của tôi
        </h1>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {ORDER_FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={`rounded-full border px-4 py-1.5 text-xs font-bold transition ${
              f.key === filter
                ? "border-[#EF4444] bg-[#EF4444] text-white"
                : "border-[#1F2937] bg-[#111827] text-[#9CA3AF] hover:text-white"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {!isInitialized || !isAuthenticated || isPending ? (
        <p className="py-16 text-center text-sm text-[#9CA3AF]">
          Đang tải vé của bạn…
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
      ) : orders.length === 0 ? (
        <div className="space-y-4 rounded-xl border border-[#1F2937] bg-[#111827] py-16 text-center">
          <p className="text-sm text-[#9CA3AF]">
            {filter === "ALL" ? "Bạn chưa có vé nào." : "Không có đơn phù hợp."}
          </p>
          {filter === "ALL" && (
            <Link
              href="/movies"
              className="inline-block rounded-lg bg-[#EF4444] px-5 py-2.5 text-xs font-bold uppercase text-white hover:bg-[#F87171]"
            >
              Đặt vé ngay
            </Link>
          )}
        </div>
      ) : (
        <ul className="space-y-4">
          {orders.map((o) => (
            <OrderCard key={o.orderId} order={o} />
          ))}
        </ul>
      )}
    </div>
  );
}

function OrderCard({ order }: { order: OrderListItem }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<"pay" | "cancel" | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const { data: showtime } = useShowtimeSummary(order.showtimeId);
  const payable = isPayable(order);

  const pay = async () => {
    setBusy("pay");
    setActionError(null);
    try {
      const session = await paymentService.initiate({
        orderId: order.orderId,
        method: "VNPAY",
      });
      window.location.assign(session.paymentUrl);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Không tạo được link thanh toán.");
      setBusy(null);
    }
  };

  const cancel = async () => {
    if (!window.confirm(`Hủy đơn ${order.orderCode} và nhả ghế?`)) return;
    setBusy("cancel");
    setActionError(null);
    try {
      await orderService.cancelOrder(order.orderId);
      await queryClient.invalidateQueries({ queryKey: myTicketKeys.orders });
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Không hủy được đơn.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <li className="overflow-hidden rounded-xl border border-[#1F2937] bg-[#111827]">
      <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-bold">{order.orderCode}</span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${ORDER_STATUS_CLASS[order.status]}`}
            >
              {ORDER_STATUS_LABEL[order.status]}
            </span>
          </div>
          <p className="truncate text-base font-bold text-white">
            {showtime?.movie?.title ?? "…"}
            {showtime?.projectionType && (
              <span className="ml-2 text-xs font-semibold text-[#9CA3AF]">
                {showtime.projectionType}
              </span>
            )}
          </p>
          {showtime && (
            <div className="space-y-1 text-xs text-[#9CA3AF]">
              <p className="flex items-center gap-1.5">
                <CalendarClock size={14} />
                {formatDateTime(showtime.startTime)}
              </p>
              <p className="flex items-center gap-1.5">
                <MapPin size={14} />
                {showtime.auditorium?.cineplex?.name}
                {showtime.auditorium?.name && ` · ${showtime.auditorium.name}`}
              </p>
            </div>
          )}
          <p className="text-[11px] text-[#6B7280]">
            Đặt lúc {formatDateTime(order.createdAt)}
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
          <span className="text-lg font-black text-[#F59E0B]">
            {formatVnd(order.pricing.finalAmount)}
          </span>
          {order.status === "PAID" && (
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="flex items-center gap-1.5 rounded-lg bg-[#EF4444] px-4 py-2 text-xs font-bold uppercase text-white hover:bg-[#F87171]"
            >
              {open ? "Ẩn vé" : "Xem vé"}
              <ChevronDown size={14} className={open ? "rotate-180" : ""} />
            </button>
          )}
          {payable && (
            <div className="flex gap-2">
              <button
                type="button"
                disabled={busy !== null}
                onClick={cancel}
                className="flex items-center gap-1.5 rounded-lg border border-[#1F2937] px-3 py-2 text-xs font-bold text-[#D1D5DB] hover:bg-[#1F2937] disabled:opacity-50"
              >
                {busy === "cancel" ? <LoaderCircle size={14} className="animate-spin" /> : <XCircle size={14} />}
                Hủy đơn
              </button>
              <button
                type="button"
                disabled={busy !== null}
                onClick={pay}
                className="flex items-center gap-1.5 rounded-lg bg-[#EF4444] px-3 py-2 text-xs font-bold text-white hover:bg-[#F87171] disabled:opacity-50"
              >
                {busy === "pay" ? <LoaderCircle size={14} className="animate-spin" /> : <CreditCard size={14} />}
                Thanh toán
              </button>
            </div>
          )}
          {payable && (
            <span className="text-[11px] text-amber-300">
              Hạn thanh toán: {formatDateTime(order.expiresAt)}
            </span>
          )}
        </div>
      </div>

      {actionError && (
        <p className="border-t border-[#1F2937] px-5 py-3 text-xs text-red-400">
          {actionError}
        </p>
      )}

      {open && <TicketList order={order} />}
    </li>
  );
}

function TicketList({ order }: { order: OrderListItem }) {
  const { order: detail, seatLabels } = useOrderTickets(
    order.orderId,
    order.showtimeId,
    true,
  );

  if (detail.isPending) {
    return (
      <p className="border-t border-[#1F2937] p-5 text-center text-xs text-[#9CA3AF]">
        Đang tải vé…
      </p>
    );
  }
  if (detail.isError) {
    return (
      <p className="border-t border-[#1F2937] p-5 text-center text-xs text-red-400">
        {detail.error.message}
      </p>
    );
  }

  const tickets = detail.data.tickets;
  return (
    <div className="border-t border-[#1F2937] bg-[#0B0F19] p-5">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {tickets.map((t) => (
          <TicketQr
            key={t.id}
            code={t.ticketCode}
            caption={`Ghế ${seatLabels.data?.get(t.seatId) ?? t.seatId} · ${formatVnd(t.price)}`}
          />
        ))}
      </div>
      <p className="mt-5 text-center text-[11px] text-[#9CA3AF]">
        Đưa mã QR cho nhân viên soát vé tại cửa phòng chiếu. Vui lòng có mặt
        trước giờ chiếu 15 phút.
      </p>
    </div>
  );
}
