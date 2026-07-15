import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../../lib/axios";

export type PostItem = {
  id: string;
  content: string;
  imageUrl: string | null;
  platforms: Array<"facebook" | "instagram" | "linkedin" | "tiktok">;
  status: "draft" | "scheduled" | "published" | "failed";
  scheduledAt: string | null;
  createdAt: string;
};

export function usePosts() {
  const qc = useQueryClient();
  const list = useQuery({
    queryKey: ["post-ai", "posts"],
    queryFn: async () => {
      const { data } = await api.get<{ items: PostItem[] }>("/post-ai/posts");
      return data.items;
    }
  });

  const create = useMutation({
    mutationFn: async (payload: {
      content: string;
      imageUrl?: string;
      platforms: string[];
      scheduledAt?: string;
    }) => {
      const { data } = await api.post("/post-ai/posts", payload);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["post-ai", "posts"] })
  });

  const schedule = useMutation({
    mutationFn: async (payload: { id: string; scheduledAt: string }) => {
      const { data } = await api.post(`/post-ai/posts/${payload.id}/schedule`, {
        scheduledAt: payload.scheduledAt
      });
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["post-ai", "posts"] })
  });

  const publish = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post(`/post-ai/posts/${id}/publish`);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["post-ai", "posts"] })
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete(`/post-ai/posts/${id}`);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["post-ai", "posts"] })
  });

  return { list, create, schedule, publish, remove };
}
