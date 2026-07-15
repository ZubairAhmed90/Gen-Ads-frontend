import { useMemo, useState } from "react";
import { useAISuggestion } from "../../hooks/crm/useAISuggestion";

export function MessageInput({
  disabled,
  onSend,
  conversationId,
  lastIncomingMessage
}: {
  disabled: boolean;
  onSend: (payload: { content: string; type: "text"; internal: boolean }) => Promise<void>;
  conversationId: string | null;
  lastIncomingMessage: string;
}) {
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const [internal, setInternal] = useState(false);
  const [aiFilled, setAiFilled] = useState(false);
  const aiSuggest = useAISuggestion();

  const max = 2000;
  const count = useMemo(() => content.length, [content.length]);

  const submit = async () => {
    if (!content.trim() || disabled || sending) return;
    setSending(true);
    try {
      await onSend({ content: content.trim(), type: "text", internal });
      setContent("");
      setInternal(false);
      setAiFilled(false);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="border-t border-dark-700/50 bg-dark-900 p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex gap-2">
          <button
            type="button"
            disabled={disabled}
            className="btn-secondary px-2 py-1 text-xs disabled:opacity-50"
          >
            Attach
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => setInternal((v) => !v)}
            className={`rounded-md border px-2 py-1 text-xs transition ${
              internal
                ? "border-amber-500/50 bg-amber-500/15 text-slate-100"
                : "border-dark-600 text-slate-300 hover:bg-dark-800"
            } disabled:opacity-50`}
          >
            Internal note
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={async () => {
              if (!conversationId || !lastIncomingMessage.trim()) return;
              const response = await aiSuggest.mutateAsync({
                conversationId,
                message: lastIncomingMessage
              });
              if (response.suggestedReply) {
                setContent(response.suggestedReply);
                setAiFilled(true);
              }
            }}
            className="rounded-md border border-brand-600/40 bg-brand-500/10 px-2 py-1 text-xs text-brand-400 hover:bg-brand-500/20 disabled:opacity-50"
          >
            {aiSuggest.isPending ? "✨ Thinking..." : "✨ AI Suggest"}
          </button>
        </div>
        <span className={`text-xs ${count > max ? "text-red-400" : "text-dark-500"}`}>{count}/{max}</span>
      </div>
      {aiFilled ? (
        <div className="mb-2 inline-flex rounded-full bg-brand-500/15 px-2 py-0.5 text-[10px] font-medium text-brand-300">
          AI Suggestion
        </div>
      ) : null}
      <textarea
        rows={3}
        disabled={disabled}
        value={content}
        onChange={(e) => {
          setContent(e.target.value.slice(0, max));
          setAiFilled(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            void submit();
          }
        }}
        placeholder={disabled ? "Select a conversation to start messaging..." : "Type a message..."}
        className="input w-full resize-none disabled:opacity-60"
      />
      <div className="mt-2 flex justify-end">
        <button
          type="button"
          onClick={() => void submit()}
          disabled={disabled || !content.trim() || sending}
          className="btn-primary px-4 py-2 text-xs disabled:opacity-50"
        >
          {sending ? "Sending..." : internal ? "Save Note" : "Send"}
        </button>
      </div>
    </div>
  );
}
