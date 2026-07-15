import { useMemo } from "react";
import type { CrmConversation } from "../../types/crm";

function timeAgo(input?: string | null) {
  if (!input) return "-";
  const d = new Date(input).getTime();
  const sec = Math.max(1, Math.floor((Date.now() - d) / 1000));
  if (sec < 60) return `${sec}s`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h`;
  return `${Math.floor(hr / 24)}d`;
}

export function ConversationList({
  conversations,
  selectedId,
  onSelect,
  search,
  setSearch,
  filter,
  setFilter,
  hasNextPage,
  fetchNextPage,
  isFetchingNextPage
}: {
  conversations: CrmConversation[];
  selectedId: string | null;
  onSelect: (c: CrmConversation) => void;
  search: string;
  setSearch: (v: string) => void;
  filter: "all" | "open" | "resolved" | "mine";
  setFilter: (v: "all" | "open" | "resolved" | "mine") => void;
  hasNextPage?: boolean;
  fetchNextPage: () => void;
  isFetchingNextPage: boolean;
}) {
  const tabs = useMemo(() => ["all", "open", "resolved", "mine"] as const, []);

  return (
    <div className="flex h-full flex-col border-r border-dark-700/50 bg-dark-900">
      <div className="border-b border-dark-700/50 p-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search conversations..."
          className="input"
        />
        <div className="mt-3 flex gap-2">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-xl px-2.5 py-1 text-xs capitalize transition ${
                filter === tab
                  ? "bg-brand-500/20 text-brand-400"
                  : "bg-dark-800 text-slate-400 hover:bg-dark-700 hover:text-slate-200"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>
      <div className="scrollbar-thin-dark flex-1 overflow-y-auto">
        {conversations.map((c) => {
          const selected = selectedId === c.id;
          const initials = c.contact.name
            .split(" ")
            .map((s) => s[0]?.toUpperCase())
            .slice(0, 2)
            .join("");
          const preview = c.messages?.[0]?.content ?? "No messages yet";
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelect(c)}
              className={`w-full border-b border-dark-700/50 p-3 text-left transition hover:bg-dark-800/60 ${
                selected ? "bg-brand-500/10" : ""
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-xs font-semibold text-white">
                  {initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium text-slate-100">{c.contact.name}</p>
                    <span className="text-[11px] text-dark-500">{timeAgo(c.lastMessageAt)}</span>
                  </div>
                  <p className="truncate text-xs text-dark-500">{c.contact.phone}</p>
                  <p className="mt-1 truncate text-xs text-slate-300">{preview}</p>
                </div>
              </div>
            </button>
          );
        })}
        {hasNextPage ? (
          <div className="p-3 text-center">
            <button
              type="button"
              onClick={fetchNextPage}
              className="btn-secondary px-3 py-1.5 text-xs"
              disabled={isFetchingNextPage}
            >
              {isFetchingNextPage ? "Loading..." : "Load more"}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
