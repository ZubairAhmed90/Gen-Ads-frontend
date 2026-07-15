import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../../lib/axios";

export function useAISettings() {
  const qc = useQueryClient();
  const settings = useQuery({
    queryKey: ["ai", "image-settings"],
    queryFn: async () => {
      const { data } = await api.get<{
        defaultImageProvider: string;
        defaultImageModel: string;
        imagesGeneratedThisMonth: number;
        creditsSpentOnImages: string;
        savedKeys: Record<string, string | null>;
      }>("/ai/image/settings");
      return data;
    }
  });

  const updateDefault = useMutation({
    mutationFn: async (payload: { provider: string; model: string }) => {
      const { data } = await api.patch("/ai/image/settings", payload);
      return data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["ai", "image-settings"] });
      void qc.invalidateQueries({ queryKey: ["ai", "image-models"] });
    }
  });

  const saveApiKey = useMutation({
    mutationFn: async (payload: { provider: string; apiKey: string }) => {
      const { data } = await api.post<{ valid: boolean; message: string }>("/ai/image/settings/api-key", payload);
      return data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["ai", "image-settings"] });
      void qc.invalidateQueries({ queryKey: ["ai", "image-models"] });
    }
  });

  const removeApiKey = useMutation({
    mutationFn: async (provider: string) => {
      const { data } = await api.delete(`/ai/image/settings/api-key/${provider}`);
      return data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["ai", "image-settings"] });
      void qc.invalidateQueries({ queryKey: ["ai", "image-models"] });
    }
  });

  return { settings, updateDefault, saveApiKey, removeApiKey };
}

