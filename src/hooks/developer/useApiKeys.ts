import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../../lib/axios";

export interface ApiKeyDto {
  id: string;
  name: string;
  keyPrefix: string;
  scopes: string[];
  createdAt: string;
  lastUsedAt: string | null;
  isActive: boolean;
}

/** Response shape when creating or rotating a key (full key shown once). */
export interface ApiKeySecretResponse {
  fullKey?: string;
  id?: string;
  keyPrefix?: string;
}

export function useApiKeys() {
  const qc = useQueryClient();

  const keys = useQuery({
    queryKey: ["developer", "keys"],
    queryFn: async () => {
      const { data } = await api.get("/developer-api/keys");
      return data as ApiKeyDto[];
    }
  });

  const create = useMutation({
    mutationFn: async (payload: { name: string; scopes: string[]; expiresAt?: string }) => {
      const { data } = await api.post("/developer-api/keys", payload);
      return data as ApiKeySecretResponse;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["developer", "keys"] })
  });

  const revoke = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete(`/developer-api/keys/${id}`);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["developer", "keys"] })
  });

  const rotate = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post(`/developer-api/keys/${id}/rotate`);
      return data as ApiKeySecretResponse;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["developer", "keys"] })
  });

  return { keys, create, revoke, rotate };
}
