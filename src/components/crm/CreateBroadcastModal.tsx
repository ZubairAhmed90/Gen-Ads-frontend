import { useMemo, useState } from "react";
import api from "../../lib/axios";
import { Select } from "../ui/Select";

type AudienceFilter = {
  tags?: string[];
  pipelineStages?: string[];
  assignedTo?: string;
};

type Props = {
  onClose: () => void;
  onSaved: () => void;
};

const pipelineStages = ["new", "contacted", "qualified", "proposal", "won", "lost"];

export function CreateBroadcastModal({ onClose, onSaved }: Props) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [tags, setTags] = useState("");
  const [stage, setStage] = useState("");
  const [sendMode, setSendMode] = useState<"now" | "schedule">("now");
  const [scheduledAt, setScheduledAt] = useState("");
  const [saving, setSaving] = useState(false);

  const filter = useMemo<AudienceFilter>(
    () => ({
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      pipelineStages: stage ? [stage] : undefined
    }),
    [stage, tags]
  );

  const [previewCount, setPreviewCount] = useState<number | null>(null);
  const canSubmit = name.trim().length > 0 && (sendMode === "now" || scheduledAt);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4">
      <div className="w-full max-w-2xl rounded-xl border border-slate-800 bg-slate-900 p-4">
        <h2 className="text-lg font-semibold">Create Broadcast</h2>
        <p className="mt-1 text-xs text-slate-400">Step {step} of 3</p>

        {step === 1 ? (
          <div className="mt-4 space-y-3">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Broadcast name"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            />
            <input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="Tags (comma separated)"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            />
            <Select
              value={stage}
              onChange={setStage}
              options={[
                { value: "", label: "All pipeline stages" },
                ...pipelineStages.map((s) => ({ value: s, label: s }))
              ]}
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="rounded-lg border border-slate-700 px-3 py-2 text-sm hover:bg-slate-800"
                onClick={async () => {
                  const { data } = await api.get<{ count: number }>("/crm/broadcasts/audience-preview", {
                    params: {
                      tags: filter.tags,
                      pipelineStages: filter.pipelineStages
                    }
                  });
                  setPreviewCount(data.count);
                }}
              >
                Preview Audience
              </button>
              <span className="text-xs text-slate-400">
                {previewCount !== null ? `${previewCount} contacts will receive this` : ""}
              </span>
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="mt-4 space-y-3">
            <input
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value)}
              placeholder="WhatsApp template name (e.g. promo_offer_v2)"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            />
            <p className="text-xs text-slate-400">
              Broadcast sends WhatsApp template messages to matching contacts.
            </p>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="mt-4 space-y-3">
            <div className="flex gap-3 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  checked={sendMode === "now"}
                  onChange={() => setSendMode("now")}
                />
                Send now
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  checked={sendMode === "schedule"}
                  onChange={() => setSendMode("schedule")}
                />
                Schedule
              </label>
            </div>
            {sendMode === "schedule" ? (
              <input
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
              />
            ) : null}
          </div>
        ) : null}

        <div className="mt-5 flex justify-between">
          <div className="flex gap-2">
            <button
              type="button"
              className="rounded-lg border border-slate-700 px-3 py-2 text-sm"
              onClick={onClose}
            >
              Cancel
            </button>
            {step > 1 ? (
              <button
                type="button"
                className="rounded-lg border border-slate-700 px-3 py-2 text-sm"
                onClick={() => setStep((s) => Math.max(1, s - 1))}
              >
                Back
              </button>
            ) : null}
          </div>
          {step < 3 ? (
            <button
              type="button"
              className="rounded-lg bg-cyan-500 px-3 py-2 text-sm font-semibold text-slate-950"
              onClick={() => setStep((s) => Math.min(3, s + 1))}
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              disabled={saving || !canSubmit}
              className="rounded-lg bg-cyan-500 px-3 py-2 text-sm font-semibold text-slate-950 disabled:opacity-60"
              onClick={async () => {
                if (!canSubmit) return;
                setSaving(true);
                try {
                  const { data } = await api.post<{ id: string }>("/crm/broadcasts", {
                    name,
                    templateId: templateId || undefined,
                    audienceFilter: filter
                  });
                  if (sendMode === "schedule" && scheduledAt) {
                    await api.post(`/crm/broadcasts/${data.id}/schedule`, {
                      scheduledAt: new Date(scheduledAt).toISOString()
                    });
                  } else {
                    await api.post(`/crm/broadcasts/${data.id}/send`);
                  }
                  onSaved();
                } finally {
                  setSaving(false);
                }
              }}
            >
              {saving ? "Saving..." : "Create Broadcast"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
