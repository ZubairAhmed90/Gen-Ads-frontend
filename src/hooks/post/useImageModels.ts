import { useQuery } from "@tanstack/react-query";
import api from "../../lib/axios";

export type ImageModel = {
  id: string;
  name: string;
  description: string;
  credits: number;
  costUsd: number;
  speed: "fast" | "medium" | "slow";
  quality: "basic" | "standard" | "high" | "ultra";
  badge?: string;
  recommended?: boolean;
};

export type ImageProvider = {
  id: "fal_ai" | "modelslab" | "google_imagen" | "openai";
  name: string;
  description: string;
  website: string;
  isConfigured: boolean;
  models: ImageModel[];
};

export function useImageModels() {
  return useQuery({
    queryKey: ["ai", "image-models"],
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { data } = await api.get<{
        providers: ImageProvider[];
        tenantDefault: { provider: string; model: string };
      }>("/ai/image/models");
      return data;
    }
  });
}

