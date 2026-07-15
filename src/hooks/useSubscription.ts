import { useQuery } from "@tanstack/react-query";
import api from "../lib/axios";

export function useSubscription() {
  return useQuery({
    queryKey: ["subscription"],
    queryFn: async () => {
      const { data } = await api.get("/billing/subscription");
      return data;
    }
  });
}
