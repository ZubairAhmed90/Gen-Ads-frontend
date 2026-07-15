import { useQuery } from "@tanstack/react-query";
import api from "../../lib/axios";
import { getAdminToken } from "./useAdminAuth";

function adminHeaders() {
  const token = getAdminToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function useAICosts(params?: { dateFrom?: string; dateTo?: string }) {
  const costs = useQuery({
    queryKey: ["admin", "ai-costs", params],
    queryFn: async () => {
      const { data } = await api.get("/admin/ai-costs", { headers: adminHeaders(), params });
      return data;
    }
  });

  const highUsage = useQuery({
    queryKey: ["admin", "ai-costs", "high-usage"],
    queryFn: async () => {
      const { data } = await api.get("/admin/ai-costs/high-usage", { headers: adminHeaders() });
      return data as Array<{ tenantId: string; aiCost: number; revenue: number }>;
    }
  });

  return { costs, highUsage };
}
