import { useEffect, useMemo, useRef } from "react";
import type { CrmConversation, CrmMessage } from "../../types/crm";
import { MessageInput } from "./MessageInput";

function formatTime(input: string) {
  return new Date(input).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function statusIcon(status: string) {
  if (status === "read") return "✓✓";
  if (status === "delivered") return "✓✓";
  if (status === "sent") return "✓";
  return "•";
}

export function ChatWindow({
  conversation,
  messages,
  onSend,
  onAssign,
  onResolve
}: {
  conversation: CrmConversation | null;
  messages: CrmMessage[];
  onSend: (payload: { content: string; type: "text"; internal: boolean }) => Promise<void>;
  onAssign: () => void;
  onResolve: () => void;
}) {
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const list = useMemo(() => [...messages].reverse(), [messages]);
  const lastIncomingMessage = useMemo(
    () =>
      [...messages]
        .reverse()
        .find((m) => m.direction === "inbound" && Boolean(m.content?.trim()))?.content ?? "",
    [messages]
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [list.length, conversation?.id]);

  if (!conversation) {
    return (
      <div className="flex h-full items-center justify-center bg-dark-950">
        <p className="text-sm text-dark-500">Select a conversation to open chat.</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-dark-950">
      <div className="flex items-center justify-between border-b border-dark-700/50 bg-dark-900 px-4 py-3">
        <div>
          <p className="font-medium text-slate-100">{conversation.contact.name}</p>
          <p className="text-xs text-dark-500">{conversation.contact.phone}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="badge-blue capitalize">{conversation.status}</span>
          <button className="btn-secondary px-2 py-1 text-xs" onClick={onAssign} type="button">
            Assign
          </button>
          <button className="btn-secondary px-2 py-1 text-xs" onClick={onResolve} type="button">
            Resolve
          </button>
        </div>
      </div>
      <div className="scrollbar-thin-dark flex-1 space-y-3 overflow-y-auto p-4">
        {list.map((m) => {
          const internal = m.status === "internal_note" || (m.content ?? "").startsWith("[internal]");
          const outbound = m.direction === "outbound";
          return (
            <div key={m.id} className={`flex ${outbound ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${
                  internal
                    ? "border border-amber-500/30 bg-amber-500/15 text-slate-100"
                    : outbound
                    ? "border border-brand-500/30 bg-brand-500/15 text-slate-100"
                    : "border border-dark-700/60 bg-dark-800/90 text-slate-100"
                }`}
              >
                {internal ? <p className="mb-1 text-[11px]">🔒 Internal note</p> : null}
                {m.type === "image" && m.mediaUrl ? (
                  <img src={m.mediaUrl} alt="attachment" className="mb-2 max-h-64 rounded-lg object-cover" />
                ) : null}
                {m.type === "document" && m.mediaUrl ? (
                  <a href={m.mediaUrl} className="mb-2 block text-brand-300 underline">
                    Open document
                  </a>
                ) : null}
                <p className="whitespace-pre-wrap break-words">{m.content ?? ""}</p>
                <div className="mt-1 flex items-center justify-end gap-2 text-[10px] text-dark-500">
                  <span>{formatTime(m.createdAt)}</span>
                  {outbound ? <span>{statusIcon(m.status)}</span> : null}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
      <MessageInput
        disabled={!conversation}
        onSend={onSend}
        conversationId={conversation?.id ?? null}
        lastIncomingMessage={lastIncomingMessage}
      />
    </div>
  );
}
