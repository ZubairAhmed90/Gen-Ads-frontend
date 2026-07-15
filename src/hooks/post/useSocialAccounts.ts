import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../../lib/axios";

type ConnectPayload = {
  accessToken: string;
  pageId?: string;
  pageName?: string;
  igAccountId?: string;
  refreshToken?: string;
  expiresAt?: string;
  name?: string;
};

type MetaAsset = {
  pageId: string;
  pageName: string;
  igAccountId: string | null;
  igName: string | null;
};

export function useSocialAccounts() {
  const qc = useQueryClient();
  const list = useQuery({
    queryKey: ["post-ai", "accounts"],
    queryFn: async () => {
      const { data } = await api.get("/post-ai/accounts");
      return data as Array<{
        id: string;
        platform: string;
        name: string;
        isActive: boolean;
      }>;
    }
  });

  const connect = useMutation({
    mutationFn: async (payload: { platform: "facebook" | "instagram" | "linkedin" | "tiktok"; data: ConnectPayload }) => {
      const { data } = await api.post(`/post-ai/accounts/${payload.platform}`, payload.data);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["post-ai", "accounts"] })
  });

  const disconnect = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete(`/post-ai/accounts/${id}`);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["post-ai", "accounts"] })
  });

  const discoverMeta = useMutation({
    mutationFn: async (accessToken: string) => {
      const { data } = await api.post<{ items: MetaAsset[] }>("/post-ai/accounts/meta/discover", { accessToken });
      return data.items;
    }
  });

  const quickConnectMeta = useMutation({
    mutationFn: async (payload: { platform: "facebook" | "instagram"; accessToken: string; pageId: string }) => {
      const { data } = await api.post("/post-ai/accounts/meta/quick-connect", payload);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["post-ai", "accounts"] })
  });

  return { list, connect, disconnect, discoverMeta, quickConnectMeta };
}
