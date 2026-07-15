import { useMemo, useState } from "react";
import api from "../../lib/axios";
import { ConversationList } from "../../components/crm/ConversationList";
import { ChatWindow } from "../../components/crm/ChatWindow";
import { ContactSidebar } from "../../components/crm/ContactSidebar";
import { useConversations } from "../../hooks/crm/useConversations";
import { useMessages } from "../../hooks/crm/useMessages";
import { useSocket } from "../../hooks/crm/useSocket";
import { useCrmStore } from "../../store/crmStore";

export function CRMPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "open" | "resolved" | "mine">("all");
  const socket = useSocket(true);

  const { selectedConversation, selectedConversationId, setSelectedConversation } = useCrmStore();
  const conversationQuery = useConversations(socket, {
    status: filter === "all" || filter === "mine" ? undefined : filter,
    assignedTo: undefined,
    search
  });
  const messageQuery = useMessages(socket, selectedConversationId);

  const conversations = useMemo(
    () => conversationQuery.data?.pages.flatMap((p) => p.items) ?? [],
    [conversationQuery.data?.pages]
  );
  const messages = useMemo(
    () => messageQuery.data?.pages.flatMap((p) => p.items) ?? [],
    [messageQuery.data?.pages]
  );

  return (
    <div className="animate-fade-in -mx-6 -mb-6 -mt-6 flex min-h-[calc(100vh-7.5rem)] flex-col">
      <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[280px_1fr] xl:grid-cols-[280px_1fr_320px]">
        <div className="min-h-0 border-b border-dark-700/50 bg-dark-900 md:border-b-0 md:border-r">
          {conversationQuery.isLoading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-16 animate-pulse rounded-xl bg-dark-800" />
              ))}
            </div>
          ) : (
            <ConversationList
              conversations={conversations}
              selectedId={selectedConversationId}
              onSelect={setSelectedConversation}
              search={search}
              setSearch={setSearch}
              filter={filter}
              setFilter={setFilter}
              hasNextPage={conversationQuery.hasNextPage}
              fetchNextPage={() => void conversationQuery.fetchNextPage()}
              isFetchingNextPage={conversationQuery.isFetchingNextPage}
            />
          )}
        </div>
        <div className="min-h-0 bg-dark-950">
          <ChatWindow
            conversation={selectedConversation}
            messages={messages}
            onSend={async ({ content, type, internal }) => {
              if (!selectedConversationId) return;
              if (internal) {
                await api.post(`/crm/conversations/${selectedConversationId}/notes`, { content });
              } else {
                await conversationQuery.sendMessage.mutateAsync({
                  conversationId: selectedConversationId,
                  content,
                  type
                });
              }
            }}
            onAssign={() => {
              if (!selectedConversationId) return;
              void api.patch(`/crm/conversations/${selectedConversationId}/assign`, { userId: "me" });
            }}
            onResolve={() => {
              if (!selectedConversationId) return;
              void api.patch(`/crm/conversations/${selectedConversationId}/resolve`);
            }}
          />
        </div>
        <div className="hidden min-h-0 border-l border-dark-700/50 bg-dark-900 xl:block">
          <ContactSidebar
            contact={selectedConversation?.contact ?? null}
            timeline={messages}
            onSaved={() => {
              void conversationQuery.refetch();
            }}
          />
        </div>
      </div>
    </div>
  );
}
