import { useQuery } from "@tanstack/react-query";
import api from "../../lib/axios";
import { getAdminToken } from "./useAdminAuth";

function adminHeaders() {
  const token = getAdminToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function usePlatformStats() {
  return useQuery({
    queryKey: ["admin", "stats"],
    queryFn: async () => {
      const { data } = await api.get("/admin/stats", { headers: adminHeaders() });
      return data;
    }
  });
}
