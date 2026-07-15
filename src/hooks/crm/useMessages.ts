import { useEffect } from "react";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import api from "../../lib/axios";
import type { CrmMessage, PaginatedResult } from "../../types/crm";
import type { Socket } from "socket.io-client";

export function useMessages(socket: Socket | null, conversationId: string | null) {
  const queryClient = useQueryClient();
  const query = useInfiniteQuery({
    queryKey: ["crm", "messages", conversationId],
    enabled: Boolean(conversationId),
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const { data } = await api.get<PaginatedResult<CrmMessage>>(
        `/crm/conversations/${conversationId}/messages`,
        { params: { page: pageParam, limit: 40 } }
      );
      return data;
    },
    getNextPageParam: (lastPage) => {
      const loaded = lastPage.page * lastPage.limit;
      return loaded < lastPage.total ? lastPage.page + 1 : undefined;
    }
  });

  useEffect(() => {
    if (!socket || !conversationId) return;
    socket.emit("join_conversation", { conversationId });
    const onNewMessage = (event: { conversationId: string }) => {
      if (event.conversationId === conversationId) {
        void query.refetch();
      }
    };
    socket.on("new_message", onNewMessage);
    socket.on("message_sent", onNewMessage);
    return () => {
      socket.off("new_message", onNewMessage);
      socket.off("message_sent", onNewMessage);
    };
  }, [conversationId, query, queryClient, socket]);

  return query;
}
