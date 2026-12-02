import { useQuery } from "@tanstack/react-query";
import { promotionService } from "../services/promotion.service";

export function usePublicPromotions(limit = 10) {
  return useQuery({
    queryKey: ["promotions", "public", limit] as const,
    queryFn: () => promotionService.getPublicPromotions(limit),
    staleTime: 60_000,
  });
}
