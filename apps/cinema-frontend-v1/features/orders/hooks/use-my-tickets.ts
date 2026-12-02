"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { seatService } from "@/features/seats/services/seat.service";
import { orderService } from "../services/order.service";
import { sortNewestFirst } from "../utils/order-status";

/** Phần cần dùng của GET /showtimes/:id */
export interface ShowtimeSummary {
  id: number;
  startTime: string;
  projectionType?: string;
  movie?: { title: string; posterUrl?: string | null; ageRating?: string };
  auditorium?: { name: string; cineplex?: { name: string; address?: string } };
}

export const myTicketKeys = {
  orders: ["orders", "my"] as const,
  order: (id: number) => ["orders", "detail", id] as const,
  showtime: (id: number) => ["showtimes", "summary", id] as const,
  seatLabels: (id: number) => ["showtimes", "seat-labels", id] as const,
};

export function useMyOrders(enabled: boolean) {
  return useQuery({
    queryKey: myTicketKeys.orders,
    queryFn: () => orderService.getMyOrders(),
    select: sortNewestFirst,
    enabled,
  });
}

export function useShowtimeSummary(showtimeId: number) {
  return useQuery({
    queryKey: myTicketKeys.showtime(showtimeId),
    queryFn: () => apiClient.get<ShowtimeSummary>(`/showtimes/${showtimeId}`),
    staleTime: 5 * 60_000,
  });
}

/** Chi tiết đơn (kèm vé) + nhãn ghế (A1, H7-H8…) của suất chiếu – chỉ tải khi mở đơn */
export function useOrderTickets(orderId: number, showtimeId: number, enabled: boolean) {
  const order = useQuery({
    queryKey: myTicketKeys.order(orderId),
    queryFn: () => orderService.getOrder(orderId),
    enabled,
  });
  const seatLabels = useSeatLabels(showtimeId, enabled);
  return { order, seatLabels };
}

/** seatId → nhãn ghế hiển thị ("A1", "H7-H8") của một suất chiếu */
export function useSeatLabels(showtimeId: number | undefined, enabled = true) {
  return useQuery({
    queryKey: myTicketKeys.seatLabels(showtimeId ?? 0),
    queryFn: async () => {
      const res = await seatService.getShowtimeSeats(showtimeId as number);
      return new Map(res.seatMatrix.map((s) => [s.seatId, s.seatNumber]));
    },
    enabled: enabled && showtimeId !== undefined,
    staleTime: 5 * 60_000,
  });
}
