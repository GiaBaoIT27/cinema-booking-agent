import { describe, expect, it } from "vitest";
import type { OrderListItem } from "../types/order.type";
import { isPayable, matchesFilter, sortNewestFirst } from "./order-status";

const order = (over: Partial<OrderListItem>): OrderListItem => ({
  orderId: 1,
  orderCode: "ORD-1",
  showtimeId: 1,
  channel: "ONLINE_WEB",
  paymentMethod: null,
  pricing: { subtotalTickets: 0, subtotalFnb: 0, discountAmount: 0, finalAmount: 0 },
  status: "PENDING",
  expiresAt: "2026-12-01T10:10:00Z",
  createdAt: "2026-12-01T10:00:00Z",
  ...over,
});

describe("order-status", () => {
  const now = Date.parse("2026-12-01T10:05:00Z");

  it("chỉ đơn PENDING chưa hết hạn mới thanh toán tiếp được", () => {
    expect(isPayable(order({}), now)).toBe(true);
    expect(isPayable(order({ expiresAt: "2026-12-01T10:04:00Z" }), now)).toBe(false);
    expect(isPayable(order({ status: "PAID" }), now)).toBe(false);
  });

  it("lọc theo nhóm trạng thái", () => {
    expect(matchesFilter(order({ status: "PAID" }), "PAID")).toBe(true);
    expect(matchesFilter(order({ status: "EXPIRED" }), "OTHER")).toBe(true);
    expect(matchesFilter(order({ status: "PENDING" }), "OTHER")).toBe(false);
    expect(matchesFilter(order({ status: "CANCELLED" }), "ALL")).toBe(true);
  });

  it("đơn mới nhất lên đầu", () => {
    const list = sortNewestFirst([
      order({ orderId: 1, createdAt: "2026-12-01T08:00:00Z" }),
      order({ orderId: 2, createdAt: "2026-12-01T09:00:00Z" }),
    ]);
    expect(list.map((o) => o.orderId)).toEqual([2, 1]);
  });
});
