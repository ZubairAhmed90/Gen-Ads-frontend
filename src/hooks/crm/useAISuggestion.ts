import { useMutation } from "@tanstack/react-query";
import api from "../../lib/axios";

export function useAISuggestion() {
  return useMutation({
    mutationFn: async (input: { conversationId: string; message: string; context?: string }) => {
      const { data } = await api.post<{
        suggestedReply: string;
        detectedLanguage: "urdu" | "english" | "roman_urdu";
        detectedIntent: string;
        confidence: number;
        cached?: boolean;
      }>("/ai/crm/suggest", input);
      return data;
    }
  });
}
