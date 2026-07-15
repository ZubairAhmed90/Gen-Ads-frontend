import { useQuery } from "@tanstack/react-query";
import api from "../../lib/axios";

export function useAnalytics(dateFrom: string, dateTo: string) {
  return useQuery({
    queryKey: ["post-ai", "analytics", dateFrom, dateTo],
    queryFn: async () => {
      const { data } = await api.get("/post-ai/analytics", {
        params: { dateFrom, dateTo }
      });
      return data as {
        totals: { reach: number; likes: number; comments: number; shares: number };
        bestPerformingPostId: string | null;
        platformBreakdown: Array<{ platform: string; reach: number; likes: number; comments: number; shares: number }>;
        trend: Array<{ date: string; reach: number; engagement: number }>;
      };
    }
  });
}
