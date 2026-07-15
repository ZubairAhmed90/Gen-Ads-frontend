import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../../lib/axios";

export interface WebhookDto {
  id: string;
  url: string;
  events: string[];
  isActive: boolean;
  lastTriggeredAt: string | null;
  failureCount: number;
}

export function useWebhooks() {
  const qc = useQueryClient();
  const webhooks = useQuery({
    queryKey: ["developer", "webhooks"],
    queryFn: async () => {
      const { data } = await api.get("/developer-api/webhooks");
      return data as WebhookDto[];
    }
  });

  const create = useMutation({
    mutationFn: async (payload: { url: string; events: string[] }) => {
      const { data } = await api.post("/developer-api/webhooks", payload);
      return data as WebhookDto;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["developer", "webhooks"] })
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete(`/developer-api/webhooks/${id}`);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["developer", "webhooks"] })
  });

  const test = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post(`/developer-api/webhooks/${id}/test`);
      return data;
    }
  });

  return { webhooks, create, remove, test };
}
