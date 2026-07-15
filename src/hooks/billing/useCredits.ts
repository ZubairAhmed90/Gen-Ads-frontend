import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../../lib/axios";

export function useCredits(page = 1, limit = 20) {
  const qc = useQueryClient();

  const balance = useQuery({
    queryKey: ["credits", "balance"],
    queryFn: async () => {
      const { data } = await api.get("/credits/balance");
      return data as { balance: number; wallet: any };
    }
  });

  const transactions = useQuery({
    queryKey: ["credits", "transactions", page, limit],
    queryFn: async () => {
      const { data } = await api.get("/credits/transactions", { params: { page, limit } });
      return data as { items: Array<any>; total: number; page: number; limit: number };
    }
  });

  const packages = useQuery({
    queryKey: ["credits", "packages"],
    queryFn: async () => {
      const { data } = await api.get("/credits/packages");
      return data as Array<any>;
    }
  });

  const purchase = useMutation({
    mutationFn: async (payload: { packageId: string; gateway: "jazzcash" | "easypaisa" }) => {
      const { data } = await api.post("/credits/purchase", payload);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["credits"] });
      qc.invalidateQueries({ queryKey: ["billing", "invoices"] });
    }
  });

  return { balance, transactions, packages, purchase };
}
