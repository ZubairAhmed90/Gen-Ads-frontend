import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../../lib/axios";

export function useBilling(page = 1, limit = 20) {
  const qc = useQueryClient();
  const subscription = useQuery({
    queryKey: ["billing", "subscription"],
    queryFn: async () => {
      const { data } = await api.get("/billing/subscription");
      return data;
    }
  });

  const invoices = useQuery({
    queryKey: ["billing", "invoices", page, limit],
    queryFn: async () => {
      const { data } = await api.get("/billing/invoices", { params: { page, limit } });
      return data as { items: Array<any>; total: number; page: number; limit: number };
    }
  });

  const paymentMethods = useQuery({
    queryKey: ["billing", "payment-methods"],
    queryFn: async () => {
      const { data } = await api.get("/billing/payment-methods");
      return data as Array<any>;
    }
  });

  const upgrade = useMutation({
    mutationFn: async (payload: { newPlan: string; billingCycle: "monthly" | "annual" }) => {
      const { data } = await api.post("/billing/upgrade", payload);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["billing"] });
      qc.invalidateQueries({ queryKey: ["subscription"] });
    }
  });

  const cancel = useMutation({
    mutationFn: async () => {
      const { data } = await api.post("/billing/cancel");
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["billing"] });
      qc.invalidateQueries({ queryKey: ["subscription"] });
    }
  });

  const setDefaultMethod = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.patch(`/billing/payment-methods/${id}/default`);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["billing", "payment-methods"] })
  });

  return { subscription, invoices, paymentMethods, upgrade, cancel, setDefaultMethod };
}
