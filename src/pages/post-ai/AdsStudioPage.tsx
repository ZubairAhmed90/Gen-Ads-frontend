import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  AdPlatformTarget,
  AdPredictionDepth,
  AdPublishPreference,
  useAds
} from "../../hooks/post/useAds";

function formatJsonLabel(k: string): string {
  return k.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase());
}

export function AdsStudioPage() {
  const [goal, setGoal] = useState("");
  const [platformTarget, setPlatformTarget] = useState<AdPlatformTarget>("facebook_instagram_ads");
  const [predictionDepth, setPredictionDepth] = useState<AdPredictionDepth>("all");
  const [publishPreference, setPublishPreference] = useState<AdPublishPreference>("manual_publish");
  const [wantsVideoBrief, setWantsVideoBrief] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [scheduleLocal, setScheduleLocal] = useState("");

  const ads = useAds(selectedId);

  useEffect(() => {
    if (!selectedId && ads.list.data?.length) {
      setSelectedId(ads.list.data[0].id);
    }
  }, [ads.list.data, selectedId]);

  const creative = ads.detail.data;

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!goal.trim()) {
      toast.error("Describe your ad goal first.");
      return;
    }
    try {
      const row = await ads.generate.mutateAsync({
        goal: goal.trim(),
        platformTarget,
        predictionDepth,
        publishPreference,
        wantsVideoCreative: wantsVideoBrief
      });
      setSelectedId(row.id);
      if (row.videoNote) toast(row.videoNote, { duration: 6000 });
      toast.success("Ad creative generated.");
    } catch (err: unknown) {
      const ax = err as { response?: { status?: number; data?: { message?: string } } };
      if (ax.response?.status === 402) toast.error("Not enough credits.");
      else toast.error(ax.response?.data?.message ?? "Generation failed.");
    }
  }

  async function handleExport() {
    if (!selectedId) return;
    try {
      await ads.exportPackage(selectedId);
      toast.success("Download started.");
    } catch {
      toast.error("Export failed.");
    }
  }

  const pred = creative?.predictionJson ?? {};
  const suggestionList = Array.isArray(creative?.suggestionsJson)
    ? (creative?.suggestionsJson as Array<{ change?: string; estimatedCtrDeltaPercent?: number }>)
    : [];

  return (
    <div className="animate-fade-in space-y-8">
      <div>
        <h2 className="text-lg font-semibold text-slate-100">AI Ads Studio</h2>
        <p className="mt-1 max-w-3xl text-sm text-dark-500">
          Describe your objective — we generate headline, primary text, CTA, a visual, and planning estimates (not
          guarantees). Choose platforms, how deep predictions go, and how you want to publish.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <form onSubmit={handleGenerate} className="space-y-4 rounded-2xl border border-dark-600 bg-dark-800/40 p-6">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-300">Ad goal</span>
            <textarea
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              rows={5}
              className="w-full rounded-xl border border-dark-600 bg-dark-900 px-4 py-3 text-sm text-slate-200 placeholder:text-dark-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              placeholder="e.g. Drive Ramadan orders for my bakery in Lahore — 20% off family trays…"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-300">Platforms</span>
              <select
                value={platformTarget}
                onChange={(e) => setPlatformTarget(e.target.value as AdPlatformTarget)}
                className="w-full rounded-xl border border-dark-600 bg-dark-900 px-3 py-2.5 text-sm text-slate-200"
              >
                <option value="facebook_ads">Facebook Ads only</option>
                <option value="instagram_ads">Instagram Ads only</option>
                <option value="facebook_instagram_ads">Facebook + Instagram</option>
                <option value="linkedin_ads">LinkedIn Ads</option>
                <option value="all_platforms">All platforms (compare)</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-300">Prediction detail</span>
              <select
                value={predictionDepth}
                onChange={(e) => setPredictionDepth(e.target.value as AdPredictionDepth)}
                className="w-full rounded-xl border border-dark-600 bg-dark-900 px-3 py-2.5 text-sm text-slate-200"
              >
                <option value="simple">Simple score (1–10)</option>
                <option value="detailed">CTR, reach & engagement</option>
                <option value="competitor">Vs industry average</option>
                <option value="all">All of the above</option>
              </select>
            </label>
          </div>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-300">Publish preference</span>
            <select
              value={publishPreference}
              onChange={(e) => setPublishPreference(e.target.value as AdPublishPreference)}
              className="w-full rounded-xl border border-dark-600 bg-dark-900 px-3 py-2.5 text-sm text-slate-200"
            >
              <option value="api_publish">Publish via Ads API (when enabled)</option>
              <option value="manual_publish">Create here — I publish in Ads Manager</option>
              <option value="download_only">Download only (Phase 2 API later)</option>
            </select>
          </label>

          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-400">
            <input
              type="checkbox"
              checked={wantsVideoBrief}
              onChange={(e) => setWantsVideoBrief(e.target.checked)}
              className="rounded border-dark-600"
            />
            Also ask for a video storyboard brief (no video file yet)
          </label>

          <button
            type="submit"
            disabled={ads.generate.isPending}
            className="w-full rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-500 disabled:opacity-50"
          >
            {ads.generate.isPending ? "Generating…" : "Generate ad + creative + estimates"}
          </button>
          <p className="text-xs text-dark-500">
            Charges credits for copy &amp; estimates plus your default image model. Check balance in the header.
          </p>
        </form>

        <div className="space-y-4 rounded-2xl border border-dark-600 bg-dark-800/40 p-6">
          <h3 className="text-sm font-semibold text-slate-200">Result</h3>
          {!creative && (
            <p className="text-sm text-dark-500">Run a generation or pick a past ad from the list below.</p>
          )}
          {creative && (
            <>
              <p className="rounded-xl border border-brand-500/30 bg-brand-600/10 px-4 py-3 text-sm text-brand-200">
                {creative.predictedSummary || (pred.summaryLine as string) || "Review predictions on the right."}
              </p>
              <div className="space-y-2 text-sm">
                <p>
                  <span className="text-dark-500">Headline</span>
                  <br />
                  <span className="text-slate-200">{creative.headline}</span>
                </p>
                <p>
                  <span className="text-dark-500">Primary text</span>
                  <br />
                  <span className="whitespace-pre-wrap text-slate-300">{creative.primaryText}</span>
                </p>
                <p>
                  <span className="text-dark-500">CTA</span>{" "}
                  <span className="font-medium text-slate-200">{creative.callToAction}</span>
                </p>
              </div>
              {creative.imageUrl && (
                <img
                  src={creative.imageUrl}
                  alt="Ad visual"
                  className="max-h-64 w-full rounded-xl border border-dark-600 object-contain"
                />
              )}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => selectedId && ads.regenCopy.mutate(selectedId)}
                  disabled={!selectedId || ads.regenCopy.isPending}
                  className="rounded-lg border border-dark-600 px-3 py-1.5 text-xs text-slate-300 hover:bg-dark-700"
                >
                  Regenerate copy
                </button>
                <button
                  type="button"
                  onClick={() => selectedId && ads.regenImage.mutate(selectedId)}
                  disabled={!selectedId || ads.regenImage.isPending}
                  className="rounded-lg border border-dark-600 px-3 py-1.5 text-xs text-slate-300 hover:bg-dark-700"
                >
                  Regenerate image
                </button>
                <button
                  type="button"
                  onClick={() => selectedId && ads.refreshPredict.mutate(selectedId)}
                  disabled={!selectedId || ads.refreshPredict.isPending}
                  className="rounded-lg border border-dark-600 px-3 py-1.5 text-xs text-slate-300 hover:bg-dark-700"
                >
                  Refresh predictions
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!selectedId) return;
                    try {
                      const r = await ads.suggest.mutateAsync(selectedId);
                      const s = r.suggestion;
                      toast.success(
                        `${String(s.change ?? "Suggestion")}${s.estimatedCtrDeltaPercent != null ? ` (~+${String(s.estimatedCtrDeltaPercent)}% CTR)` : ""}`
                      );
                    } catch {
                      toast.error("Suggestion failed or insufficient credits.");
                    }
                  }}
                  disabled={!selectedId || ads.suggest.isPending}
                  className="rounded-lg border border-brand-500/40 px-3 py-1.5 text-xs text-brand-300 hover:bg-brand-600/10"
                >
                  One improvement tip
                </button>
              </div>

              {suggestionList.length > 0 && (
                <div className="rounded-xl border border-brand-500/25 bg-brand-600/5 p-4">
                  <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-brand-400/90">
                    AI suggestions
                  </h4>
                  <ul className="list-inside list-disc space-y-1 text-xs text-slate-300">
                    {suggestionList.map((s, i) => (
                      <li key={i}>
                        {s.change ?? JSON.stringify(s)}
                        {s.estimatedCtrDeltaPercent != null && (
                          <span className="text-brand-300">
                            {" "}
                            (~+{String(s.estimatedCtrDeltaPercent)}% CTR)
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="rounded-xl border border-dark-600 bg-dark-900/50 p-4">
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-dark-500">
                  Prediction breakdown
                </h4>
                <dl className="grid gap-2 text-xs sm:grid-cols-2">
                  {Object.entries(pred).map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-dark-500">{formatJsonLabel(k)}</dt>
                      <dd className="text-slate-300">{typeof v === "object" ? JSON.stringify(v) : String(v)}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="flex flex-wrap items-end gap-3 border-t border-dark-600 pt-4">
                <label className="flex flex-col text-xs">
                  <span className="mb-1 text-dark-500">Schedule reminder (stored)</span>
                  <input
                    type="datetime-local"
                    value={scheduleLocal}
                    onChange={(e) => setScheduleLocal(e.target.value)}
                    className="rounded-lg border border-dark-600 bg-dark-900 px-2 py-1.5 text-slate-200"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    if (!selectedId || !scheduleLocal) {
                      toast.error("Pick date & time.");
                      return;
                    }
                    ads.schedule.mutate(
                      { id: selectedId, scheduledAt: new Date(scheduleLocal).toISOString() },
                      {
                        onSuccess: () => toast.success("Scheduled."),
                        onError: () => toast.error("Schedule failed.")
                      }
                    );
                  }}
                  disabled={!scheduleLocal || ads.schedule.isPending}
                  className="rounded-lg bg-dark-700 px-3 py-2 text-xs text-slate-200 hover:bg-dark-600"
                >
                  Save schedule
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!selectedId) return;
                    ads.publish.mutate(selectedId, {
                      onSuccess: (data) => toast.success(data.message ?? "Done."),
                      onError: () => toast.error("Publish action failed.")
                    });
                  }}
                  disabled={ads.publish.isPending}
                  className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-medium text-white hover:bg-emerald-600"
                >
                  Approve / publish flow
                </button>
                <button
                  type="button"
                  onClick={() => void handleExport()}
                  disabled={!selectedId}
                  className="rounded-lg border border-dark-600 px-3 py-2 text-xs text-slate-300 hover:bg-dark-700"
                >
                  Export JSON
                </button>
              </div>
              {creative.publishError && (
                <p className="text-xs text-amber-400">{creative.publishError}</p>
              )}
            </>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-dark-600 bg-dark-800/40 p-6">
        <h3 className="mb-4 text-sm font-semibold text-slate-200">Recent ads</h3>
        {ads.list.isLoading && <p className="text-sm text-dark-500">Loading…</p>}
        <ul className="space-y-2">
          {ads.list.data?.map((row) => (
            <li key={row.id}>
              <button
                type="button"
                onClick={() => setSelectedId(row.id)}
                className={`w-full rounded-xl border px-4 py-3 text-left text-sm transition ${
                  selectedId === row.id
                    ? "border-brand-500 bg-brand-600/10 text-slate-100"
                    : "border-dark-600 bg-dark-900/40 text-slate-400 hover:border-dark-500"
                }`}
              >
                <span className="font-medium text-slate-200">{row.headline ?? row.goal.slice(0, 60)}…</span>
                <span className="ml-2 text-xs text-dark-500">{row.status}</span>
                {row.predictedSummary && (
                  <p className="mt-1 line-clamp-2 text-xs text-dark-500">{row.predictedSummary}</p>
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
