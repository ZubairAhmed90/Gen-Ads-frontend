import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { usePosts } from "../../hooks/post/usePosts";

function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function endOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0);
}

const platformColor: Record<string, string> = {
  facebook: "bg-blue-500/25 text-blue-300 border border-blue-500/30",
  instagram: "bg-pink-500/25 text-pink-300 border border-pink-500/30",
  linkedin: "bg-sky-700/30 text-sky-200 border border-sky-500/30",
  tiktok: "bg-dark-700 text-slate-100 border border-dark-600"
};

type RescheduleTarget = { id: string; scheduledAt: string | null; content: string };

export function ContentCalendarPage() {
  const posts = usePosts();
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const days = Array.from({ length: monthEnd.getDate() }, (_, i) => i + 1);

  const [reschedule, setReschedule] = useState<RescheduleTarget | null>(null);
  const [nextIso, setNextIso] = useState("");

  const scheduled = useMemo(
    () =>
      (posts.list.data ?? []).filter(
        (p) => p.scheduledAt && new Date(p.scheduledAt) >= monthStart && new Date(p.scheduledAt) <= monthEnd
      ),
    [monthEnd, monthStart, posts.list.data]
  );

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Content calendar</h1>
        <p className="page-subtitle">Scheduled posts for this month. Tap an event to reschedule.</p>
      </div>

      <div className="grid grid-cols-2 gap-2 md:grid-cols-4 lg:grid-cols-7">
        {days.map((day) => {
          const dayItems = scheduled.filter((p) => new Date(p.scheduledAt as string).getDate() === day);
          return (
            <div key={day} className="card min-h-36 p-2">
              <div className="text-xs font-semibold text-dark-500">{day}</div>
              <div className="mt-2 space-y-1">
                {dayItems.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="block w-full rounded-lg border border-dark-600 bg-dark-800/80 p-2 text-left text-[11px] text-slate-200 transition hover:border-brand-500/40"
                    onClick={() => {
                      setReschedule({ id: p.id, scheduledAt: p.scheduledAt ?? null, content: p.content });
                      setNextIso(p.scheduledAt ? new Date(p.scheduledAt).toISOString().slice(0, 16) : "");
                    }}
                  >
                    <div className="line-clamp-2">{p.content}</div>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {p.platforms.map((platform) => (
                        <span key={platform} className={`rounded px-1 text-[10px] ${platformColor[platform] ?? "bg-dark-700"}`}>
                          {platform.toUpperCase()}
                        </span>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-6 flex flex-wrap gap-2 text-xs">
        {Object.entries(platformColor).map(([platform, cls]) => (
          <span key={platform} className={`rounded-lg px-2 py-1 ${cls}`}>
            {platform.toUpperCase()}
          </span>
        ))}
      </div>

      {reschedule ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-950/80 p-4 backdrop-blur-sm">
          <div className="card w-full max-w-md p-6">
            <h3 className="text-lg font-bold text-white">Reschedule post</h3>
            <p className="mt-2 line-clamp-3 text-sm text-dark-500">{reschedule.content}</p>
            <label className="mt-4 block text-xs font-medium text-dark-500" htmlFor="reschedule-at">
              New date & time
            </label>
            <input
              id="reschedule-at"
              type="datetime-local"
              className="input mt-1"
              value={nextIso}
              onChange={(e) => setNextIso(e.target.value)}
            />
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" className="btn-secondary" onClick={() => setReschedule(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={async () => {
                  if (!nextIso) {
                    toast.error("Pick a date and time");
                    return;
                  }
                  const iso = new Date(nextIso).toISOString();
                  try {
                    await posts.schedule.mutateAsync({ id: reschedule.id, scheduledAt: iso });
                    setReschedule(null);
                    toast.success("Post rescheduled");
                  } catch {
                    toast.error("Could not reschedule");
                  }
                }}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
