import { create } from "zustand";
import type { CrmConversation } from "../types/crm";

interface CrmState {
  selectedConversationId: string | null;
  selectedConversation: CrmConversation | null;
  setSelectedConversation: (conversation: CrmConversation | null) => void;
  clearSelection: () => void;
}

export const useCrmStore = create<CrmState>((set) => ({
  selectedConversationId: null,
  selectedConversation: null,
  setSelectedConversation: (conversation) =>
    set({
      selectedConversationId: conversation?.id ?? null,
      selectedConversation: conversation
    }),
  clearSelection: () =>
    set({
      selectedConversationId: null,
      selectedConversation: null
    })
}));
