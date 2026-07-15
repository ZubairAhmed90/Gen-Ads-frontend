import { useMutation } from "@tanstack/react-query";
import api from "../../lib/axios";

export type PostChatMode = "caption" | "image" | "template";
export type ChatRole = "user" | "assistant";
export type ChatHistoryItem = { role: ChatRole; content: string };
export type ChatTemplate = { id: string; title: string; category: string; content: string };

export type PostAIChatResponse = {
  type: "caption" | "image" | "template_list" | "message";
  content: string;
  imageUrl?: string;
  templates?: ChatTemplate[];
  provider?: string;
  model?: string;
  creditsUsed: number;
  generationTimeMs?: number;
  followUpSuggestions?: string[];
};

export function usePostAIChat() {
  return useMutation({
    mutationFn: async (input: {
      message: string;
      history: ChatHistoryItem[];
      mode: PostChatMode;
      platforms: Array<"facebook" | "instagram" | "linkedin" | "tiktok">;
      tenantContext?: string;
      provider?: "fal_ai" | "modelslab" | "google_imagen" | "openai";
      model?: string;
    }) => {
      const { data } = await api.post<PostAIChatResponse>("/ai/post/chat", input);
      return data;
    }
  });
}

