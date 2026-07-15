import { useMemo, useState } from "react";
import { Select } from "../ui/Select";

type Platform = "facebook" | "instagram" | "linkedin" | "tiktok";

type ChatSession = {
  id: string;
  title: string;
  updatedAt: number;
};

type Props = {
  content: string;
  imageUrl: string;
  platforms: Platform[];
  scheduledAt: string;
  onScheduledAtChange: (value: string) => void;
  onPublishNow: () => void;
  onSaveDraft: () => void;
  isPublishing: boolean;
  sessionCreditsUsed: number;
  creditBalance: number;
  sessions: ChatSession[];
  activeSessionId: string;
  onSessionSwitch: (id: string) => void;
  options: {
    tone: string;
    style: string;
    language: string;
    audience: string;
  };
  onOptionsChange: (next: { tone: string; style: string; language: string; audience: string }) => void;
};

export function PostPublishPanel(props: Props) {
  const {
    content,
    imageUrl,
    platforms,
    scheduledAt,
    onScheduledAtChange,
    onPublishNow,
    onSaveDraft,
    isPublishing,
    sessionCreditsUsed,
    creditBalance,
    sessions,
    activeSessionId,
    onSessionSwitch,
    options,
    onOptionsChange
  } = props;
  const [tab, setTab] = useState<"preview" | "chats" | "options">("preview");
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [previewPlatform, setPreviewPlatform] = useState<Platform>(platforms[0] ?? "facebook");

  const stats = useMemo(
    () =>
      ({
        facebook: 63206,
        instagram: 2200,
        linkedin: 3000,
        tiktok: 2200
      }) as const,
    []
  );

  return (
    <div className="card h-full min-h-[78vh] p-4">
      <div className="mb-3 flex flex-wrap gap-2">
        {[
          { id: "preview", label: "Preview" },
          { id: "chats", label: "Chats" },
          { id: "options", label: "Options" }
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${tab === item.id ? "bg-gradient-brand text-white" : "bg-dark-700 text-dark-500"}`}
            onClick={() => setTab(item.id as "preview" | "chats" | "options")}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "chats" ? (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-slate-100">Conversation History</p>
          <div className="max-h-64 space-y-2 overflow-auto">
            {sessions.map((session) => (
              <button
                key={session.id}
                type="button"
                className={`w-full rounded-xl border p-3 text-left ${session.id === activeSessionId ? "border-brand-500 bg-brand-500/10" : "border-dark-600 bg-dark-800/60"}`}
                onClick={() => onSessionSwitch(session.id)}
              >
                <p className="line-clamp-1 text-sm font-medium text-slate-100">{session.title}</p>
                <p className="mt-1 text-xs text-dark-500">{new Date(session.updatedAt).toLocaleString()}</p>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {tab === "options" ? (
        <div className="space-y-3">
          <p className="text-sm font-semibold text-slate-100">Easy Options Folder</p>
          <Select
            label="Tone"
            value={options.tone}
            onChange={(value) => onOptionsChange({ ...options, tone: value })}
            options={[
              { value: "professional", label: "Professional" },
              { value: "casual", label: "Casual" },
              { value: "funny", label: "Funny" },
              { value: "promotional", label: "Promotional" },
              { value: "informative", label: "Informative" },
              { value: "inspirational", label: "Inspirational" }
            ]}
          />
          <Select
            label="Style"
            value={options.style}
            onChange={(value) => onOptionsChange({ ...options, style: value })}
            options={[
              { value: "short", label: "Short" },
              { value: "medium", label: "Medium" },
              { value: "long", label: "Long" },
              { value: "bullets", label: "Bullets" }
            ]}
          />
          <Select
            label="Language"
            value={options.language}
            onChange={(value) => onOptionsChange({ ...options, language: value })}
            options={[
              { value: "english", label: "English" },
              { value: "urdu", label: "Urdu" },
              { value: "roman_urdu", label: "Roman Urdu" }
            ]}
          />
          <Select
            label="Audience"
            value={options.audience}
            onChange={(value) => onOptionsChange({ ...options, audience: value })}
            options={[
              { value: "general", label: "General audience" },
              { value: "young", label: "Young adults" },
              { value: "professionals", label: "Professionals" },
              { value: "families", label: "Families" }
            ]}
          />
        </div>
      ) : null}

      {tab === "preview" ? (
        <div className="space-y-4">
          <div>
            <p className="text-sm font-semibold text-slate-100">Current Post Preview</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {(["facebook", "instagram", "linkedin", "tiktok"] as Platform[]).map((platform) => (
                <button
                  key={platform}
                  type="button"
                  className={`rounded-full px-2.5 py-1 text-xs ${previewPlatform === platform ? "bg-brand-500/20 text-brand-300" : "bg-dark-700 text-dark-500"}`}
                  onClick={() => setPreviewPlatform(platform)}
                >
                  {platform.slice(0, 2).toUpperCase()}
                </button>
              ))}
            </div>
            <div className="mt-3 rounded-xl border border-dark-700 bg-dark-800 p-4">
              <p className="whitespace-pre-wrap text-sm text-slate-100">{content || "Your post caption will appear here..."}</p>
              {imageUrl ? <img src={imageUrl} alt="Post" className="mt-3 max-h-64 w-full rounded-xl object-cover" /> : null}
            </div>
          </div>

          <div className="rounded-xl border border-dark-700 bg-dark-900 p-3">
            <p className="text-sm font-semibold text-slate-100">Post Details</p>
            <p className="mt-2 text-xs text-dark-500">Platforms: {platforms.join(", ")}</p>
            <p className="text-xs text-dark-500">
              Characters ({previewPlatform}): {content.length}/{stats[previewPlatform]}
            </p>
            <p className="text-xs text-dark-500">Image: {imageUrl ? "Attached" : "Not attached"}</p>
          </div>

          <div className="rounded-xl border border-dark-700 bg-dark-900 p-3">
            <p className="text-sm font-semibold text-slate-100">Publish Controls</p>
            <button type="button" className="btn-primary mt-3 w-full" disabled={isPublishing || !content.trim()} onClick={onPublishNow}>
              {isPublishing ? "Publishing..." : "Publish Now"}
            </button>
            <button type="button" className="btn-secondary mt-2 w-full" onClick={() => setScheduleOpen((v) => !v)}>
              Schedule
            </button>
            {scheduleOpen ? (
              <div className="mt-2">
                <input className="input" type="datetime-local" value={scheduledAt} onChange={(event) => onScheduledAtChange(event.target.value)} />
                <p className="mt-1 text-xs text-dark-500">💡 Best time: Tuesday 6-9 PM</p>
              </div>
            ) : null}
            <button type="button" className="btn-ghost mt-2 w-full" onClick={onSaveDraft}>
              Save Draft
            </button>
          </div>
        </div>
      ) : null}

      <div className="mt-auto rounded-xl border border-dark-700 bg-dark-900 p-3">
        <p className="text-sm font-semibold text-slate-100">Credits Summary</p>
        <p className="mt-1 text-xs text-dark-500">This session used: {sessionCreditsUsed} credits</p>
        <p className="text-xs text-dark-500">Remaining balance: {creditBalance.toLocaleString()} credits</p>
        <a href="/billing/credits" className="mt-1 inline-block text-xs text-brand-300 hover:text-brand-200">
          Buy more credits →
        </a>
      </div>
    </div>
  );
}

