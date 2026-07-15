import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../../lib/axios";

export type AdPlatformTarget =
  | "facebook_ads"
  | "instagram_ads"
  | "facebook_instagram_ads"
  | "linkedin_ads"
  | "all_platforms";

export type AdPredictionDepth = "simple" | "detailed" | "competitor" | "all";

export type AdPublishPreference = "api_publish" | "manual_publish" | "download_only";

export type AdCreativeRow = {
  id: string;
  goal: string;
  platformTarget: AdPlatformTarget;
  predictionDepth: AdPredictionDepth;
  publishPreference: AdPublishPreference;
  headline: string | null;
  primaryText: string | null;
  callToAction: string | null;
  imagePrompt: string | null;
  imageUrl: string | null;
  predictionJson: Record<string, unknown> | null;
  suggestionsJson: unknown;
  predictedSummary: string | null;
  creditsUsedTotal: unknown;
  status: string;
  scheduledAt: string | null;
  publishError: string | null;
  createdAt: string;
  updatedAt: string;
};

export function useAds(selectedId?: string | null) {
  const qc = useQueryClient();

  const list = useQuery({
    queryKey: ["post-ai", "ads"],
    queryFn: async () => {
      const { data } = await api.get<
        Array<{
          id: string;
          goal: string;
          headline: string | null;
          predictedSummary: string | null;
          platformTarget: AdPlatformTarget;
          predictionDepth: AdPredictionDepth;
          publishPreference: AdPublishPreference;
          status: string;
          scheduledAt: string | null;
          imageUrl: string | null;
          creditsUsedTotal: unknown;
          createdAt: string;
          updatedAt: string;
        }>
      >("/post-ai/ads");
      return data;
    }
  });

  const detail = useQuery({
    queryKey: ["post-ai", "ads", selectedId],
    queryFn: async () => {
      const { data } = await api.get<AdCreativeRow>(`/post-ai/ads/${selectedId}`);
      return data;
    },
    enabled: Boolean(selectedId)
  });

  const generate = useMutation({
    mutationFn: async (payload: {
      goal: string;
      platformTarget: AdPlatformTarget;
      predictionDepth: AdPredictionDepth;
      publishPreference: AdPublishPreference;
      wantsVideoCreative?: boolean;
    }) => {
      const { data } = await api.post("/post-ai/ads/generate", payload);
      return data as AdCreativeRow & { creditsUsedTotal?: number; videoNote?: string };
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["post-ai", "ads"] });
      qc.invalidateQueries({ queryKey: ["post-ai", "ads", data.id] });
    }
  });

  const refreshPredict = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post(`/post-ai/ads/${id}/predict`);
      return data;
    },
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: ["post-ai", "ads"] });
      qc.invalidateQueries({ queryKey: ["post-ai", "ads", id] });
    }
  });

  const suggest = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post(`/post-ai/ads/${id}/suggest`);
      return data as { suggestion: Record<string, unknown>; creditsUsed: number };
    }
  });

  const regenCopy = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post(`/post-ai/ads/${id}/regenerate-copy`);
      return data;
    },
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: ["post-ai", "ads"] });
      qc.invalidateQueries({ queryKey: ["post-ai", "ads", id] });
    }
  });

  const regenImage = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post(`/post-ai/ads/${id}/regenerate-image`);
      return data;
    },
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: ["post-ai", "ads"] });
      qc.invalidateQueries({ queryKey: ["post-ai", "ads", id] });
    }
  });

  const schedule = useMutation({
    mutationFn: async (payload: { id: string; scheduledAt: string }) => {
      const { data } = await api.post(`/post-ai/ads/${payload.id}/schedule`, {
        scheduledAt: payload.scheduledAt
      });
      return data;
    },
    onSuccess: (_, p) => {
      qc.invalidateQueries({ queryKey: ["post-ai", "ads"] });
      qc.invalidateQueries({ queryKey: ["post-ai", "ads", p.id] });
    }
  });

  const publish = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post(`/post-ai/ads/${id}/publish`);
      return data as {
        ok?: boolean;
        mode?: string;
        message?: string;
        checklist?: string[];
      };
    },
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: ["post-ai", "ads"] });
      qc.invalidateQueries({ queryKey: ["post-ai", "ads", id] });
    }
  });

  const exportPackage = async (id: string) => {
    const { data } = await api.get<Record<string, unknown>>(`/post-ai/ads/${id}/export`);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `genads-studio-ad-${id.slice(0, 8)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return {
    list,
    detail,
    generate,
    refreshPredict,
    suggest,
    regenCopy,
    regenImage,
    schedule,
    publish,
    exportPackage
  };
}
