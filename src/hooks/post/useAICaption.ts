import { useMutation } from "@tanstack/react-query";
import api from "../../lib/axios";

export function useAICaption() {
  return useMutation({
    mutationFn: async (input: {
      topic: string;
      tone: "professional" | "casual" | "funny" | "promotional" | "informative" | "inspirational";
      platform: "instagram" | "linkedin" | "facebook" | "tiktok";
      language: "english" | "urdu" | "roman_urdu";
      businessDescription?: string;
      keywords?: string[];
    }) => {
      const { data } = await api.post<{
        caption: string;
        hashtags: string[];
        emojis: string[];
        characterCount: number;
        platformWarnings: string[];
      }>("/ai/post/caption", input);
      return data;
    }
  });
}
