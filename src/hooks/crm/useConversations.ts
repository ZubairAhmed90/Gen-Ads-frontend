import { useEffect } from "react";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../lib/axios";
import type { CrmConversation, CrmMessage, PaginatedResult } from "../../types/crm";
import type { Socket } from "socket.io-client";

interface Filters {
  status?: string;
  assignedTo?: string;
  search?: string;
}

export function useConversations(socket: Socket | null, filters: Filters) {
  const queryClient = useQueryClient();
  const key = ["crm", "conversations", filters] as const;

  const query = useInfiniteQuery({
    queryKey: key,
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const { data } = await api.get<PaginatedResult<CrmConversation>>("/crm/conversations", {
        params: {
          page: pageParam,
          limit: 20,
          status: filters.status,
          assignedTo: filters.assignedTo
        }
      });
      return data;
    },
    getNextPageParam: (lastPage) => {
      const loaded = lastPage.page * lastPage.limit;
      return loaded < lastPage.total ? lastPage.page + 1 : undefined;
    }
  });

  useEffect(() => {
    if (!socket) return;
    const onNewMessage = (event: { conversationId: string; message: CrmMessage }) => {
      queryClient.setQueriesData({ queryKey: ["crm", "conversations"] }, (existing: unknown) => existing);
      void query.refetch();
      queryClient.setQueryData(["crm", "messages", event.conversationId], (old: unknown) => old);
    };
    socket.on("new_message", onNewMessage);
    socket.on("message_sent", onNewMessage);
    return () => {
      socket.off("new_message", onNewMessage);
      socket.off("message_sent", onNewMessage);
    };
  }, [query, queryClient, socket]);

  const sendMessage = useMutation({
    mutationFn: async (payload: { conversationId: string; content: string; type: string }) => {
      const { data } = await api.post(`/crm/conversations/${payload.conversationId}/messages`, {
        content: payload.content,
        type: payload.type
      });
      return data;
    },
    onSuccess: () => {
      void query.refetch();
    }
  });

  return { ...query, sendMessage };
}
