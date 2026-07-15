import { useMemo, useState } from "react";
import api from "../../lib/axios";
import type { CrmContact, CrmMessage, PipelineStage } from "../../types/crm";
import { Select } from "../ui/Select";

const stages: PipelineStage[] = ["new", "contacted", "qualified", "proposal", "won", "lost"];

export function ContactSidebar({
  contact,
  timeline,
  onSaved
}: {
  contact: CrmContact | null;
  timeline: CrmMessage[];
  onSaved: () => void;
}) {
  const [draft, setDraft] = useState<CrmContact | null>(contact);
  const [saving, setSaving] = useState(false);

  const initials = useMemo(() => {
    const n = draft?.name ?? "C";
    return n
      .split(" ")
      .map((s) => s[0]?.toUpperCase())
      .slice(0, 2)
      .join("");
  }, [draft?.name]);

  if (!contact || !draft) {
    return (
      <div className="flex h-full items-center justify-center border-l border-dark-700/50 bg-dark-900 p-4">
        <p className="text-xs text-dark-500">Select conversation to view contact.</p>
      </div>
    );
  }

  return (
    <div className="scrollbar-thin-dark h-full overflow-y-auto border-l border-dark-700/50 bg-dark-900 p-4">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-brand text-sm font-semibold text-white">
          {initials}
        </div>
        <input
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          className="input"
        />
      </div>
      <div className="space-y-3">
        <input value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} className="input" placeholder="Phone" />
        <input value={draft.email ?? ""} onChange={(e) => setDraft({ ...draft, email: e.target.value || null })} className="input" placeholder="Email" />
        <Select
          value={draft.pipelineStage}
          onChange={(value) => setDraft({ ...draft, pipelineStage: value as PipelineStage })}
          options={stages.map((s) => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) }))}
        />
        <input
          value={(draft.tags ?? []).join(", ")}
          onChange={(e) =>
            setDraft({
              ...draft,
              tags: e.target.value
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean)
            })
          }
          className="input"
          placeholder="Tags comma separated"
        />
        <textarea
          rows={3}
          value={draft.notes ?? ""}
          onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
          className="input"
          placeholder="Notes"
        />
        <button
          type="button"
          disabled={saving}
          onClick={async () => {
            setSaving(true);
            try {
              await api.patch(`/crm/contacts/${draft.id}`, {
                name: draft.name,
                phone: draft.phone,
                email: draft.email,
                tags: draft.tags,
                notes: draft.notes,
                pipelineStage: draft.pipelineStage
              });
              onSaved();
            } finally {
              setSaving(false);
            }
          }}
          className="btn-primary w-full justify-center py-2 text-xs disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Contact"}
        </button>
      </div>

      <div className="mt-6">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-dark-500">Timeline</p>
        <div className="space-y-2">
          {timeline.length === 0 ? (
            <p className="text-xs text-dark-500">No activity yet.</p>
          ) : (
            timeline.map((item) => (
              <div key={item.id} className="rounded-xl border border-dark-700/70 bg-dark-950/80 p-2">
                <p className="text-xs text-slate-200">{item.content ?? item.type}</p>
                <p className="mt-1 text-[10px] text-dark-500">{new Date(item.createdAt).toLocaleString()}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
