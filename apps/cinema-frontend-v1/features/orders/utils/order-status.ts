import type { OrderListItem, OrderStatus } from "../types/order.type";

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: "Chờ thanh toán",
  PAID: "Đã thanh toán",
  EXPIRED: "Hết hạn",
  CANCELLED: "Đã hủy",
  REFUNDED: "Đã hoàn tiền",
};

export const ORDER_STATUS_CLASS: Record<OrderStatus, string> = {
  PENDING: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  PAID: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  EXPIRED: "border-slate-500/40 bg-slate-500/10 text-slate-300",
  CANCELLED: "border-red-500/40 bg-red-500/10 text-red-300",
  REFUNDED: "border-sky-500/40 bg-sky-500/10 text-sky-300",
};

export type OrderFilter = "ALL" | "PAID" | "PENDING" | "OTHER";

export const ORDER_FILTERS: { key: OrderFilter; label: string }[] = [
  { key: "ALL", label: "Tất cả" },
  { key: "PAID", label: "Đã thanh toán" },
  { key: "PENDING", label: "Chờ thanh toán" },
  { key: "OTHER", label: "Hết hạn / Đã hủy" },
];

export function matchesFilter(order: OrderListItem, filter: OrderFilter) {
  if (filter === "ALL") return true;
  if (filter === "OTHER") return order.status !== "PAID" && order.status !== "PENDING";
  return order.status === filter;
}

/** Đơn còn thanh toán tiếp được: PENDING và chưa quá hạn */
export function isPayable(order: OrderListItem, now = Date.now()) {
  return order.status === "PENDING" && Date.parse(order.expiresAt) > now;
}

export function sortNewestFirst(orders: OrderListItem[]) {
  return [...orders].sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  );
}

export const formatVnd = (n: number) =>
  `${Number(n).toLocaleString("vi-VN")} đ`;

export function formatDateTime(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
}
