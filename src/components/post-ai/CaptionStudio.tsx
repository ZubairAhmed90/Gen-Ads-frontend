import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import api from "../../lib/axios";
import { Select } from "../ui/Select";
import { CreditCostBadge } from "./CreditCostBadge";

type Platform = "facebook" | "instagram" | "linkedin" | "tiktok";

const LIMITS: Record<Platform, number> = { facebook: 63206, instagram: 2200, linkedin: 3000, tiktok: 2200 };

type Props = {
  content: string;
  setContent: (value: string) => void;
  platforms: Platform[];
  setPlatforms: (value: Platform[]) => void;
  imageUrl: string;
  setImageUrl: (value: string) => void;
  scheduledAt: string;
  setScheduledAt: (value: string) => void;
  onSwitchTab: (tab: "write" | "image" | "template") => void;
  onSubmit: () => void;
  isPublishing: boolean;
  creditBalance: number;
};

export function CaptionStudio(props: Props) {
  const { content, setContent, platforms, setPlatforms, imageUrl, setImageUrl, scheduledAt, setScheduledAt, onSwitchTab, onSubmit, isPublishing, creditBalance } = props;
  const [openAi, setOpenAi] = useState(true);
  const [topic, setTopic] = useState("");
  const [businessContext, setBusinessContext] = useState("");
  const [tone, setTone] = useState("professional");
  const [style, setStyle] = useState("medium");
  const [colorTheme, setColorTheme] = useState("Professional Blue");
  const [seasonEvent, setSeasonEvent] = useState("No specific event");
  const [audience, setAudience] = useState("General audience");
  const [language, setLanguage] = useState("english");
  const [hashtags, setHashtags] = useState("Moderate (5-10)");
  const [emojiUsage, setEmojiUsage] = useState("Moderate");
  const [keywordInput, setKeywordInput] = useState("");
  const [keywords, setKeywords] = useState<string[]>([]);
  const [aiResult, setAiResult] = useState("");
  const [aiTags, setAiTags] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [publishMode, setPublishMode] = useState<"now" | "later">("now");

  const warnings = useMemo(() => {
    return platforms.map((platform) => {
      const limit = LIMITS[platform];
      const remaining = limit - content.length;
      return { platform, limit, remaining };
    });
  }, [content.length, platforms]);

  function togglePlatform(platform: Platform) {
    const next = platforms.includes(platform) ? platforms.filter((p) => p !== platform) : [...platforms, platform];
    setPlatforms(next.length ? next : ["facebook"]);
  }

  async function generateCaption(regenerate = false) {
    if (creditBalance < (regenerate ? 1 : 2)) {
      toast.error("Not enough credits");
      return;
    }
    setIsGenerating(true);
    try {
      const { data } = await api.post<{
        caption: string;
        hashtags: string[];
      }>("/ai/post/caption", {
        topic: topic || content || "Promotional post",
        tone: tone === "casual-fun" ? "casual" : tone === "educational" ? "informative" : tone === "inspirational" ? "inspirational" : tone === "promotional" ? "promotional" : "professional",
        platform: platforms[0] ?? "facebook",
        language: language === "bilingual" ? "roman_urdu" : language,
        businessDescription: businessContext || undefined,
        keywords
      });
      setAiResult(data.caption);
      setAiTags(data.hashtags ?? []);
      toast.success("Caption generated");
    } catch {
      toast.error("AI caption generation failed");
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <p className="mb-2 text-sm font-semibold text-slate-200">Post to:</p>
        <div className="flex flex-wrap gap-2">
          {[
            { id: "facebook", label: "Facebook", color: "border-blue-500/60 text-blue-300" },
            { id: "instagram", label: "Instagram", color: "border-pink-500/60 text-pink-300" },
            { id: "linkedin", label: "LinkedIn", color: "border-cyan-500/60 text-cyan-300" },
            { id: "tiktok", label: "TikTok", color: "border-slate-300/60 text-slate-100" }
          ].map((platform) => (
            <button key={platform.id} type="button" className={`rounded-full border px-3 py-1.5 text-xs ${platforms.includes(platform.id as Platform) ? `${platform.color} bg-dark-900` : "border-dark-600 bg-dark-700 text-dark-500"}`} onClick={() => togglePlatform(platform.id as Platform)}>
              {platforms.includes(platform.id as Platform) ? "✓ " : ""}{platform.label}
            </button>
          ))}
        </div>
        <div className="mt-3 space-y-1 text-xs">
          {warnings.map((w) => (
            <p key={w.platform} className={w.remaining < 0 ? "text-red-400" : w.remaining < 150 ? "text-amber-400" : "text-dark-500"}>
              {w.platform}: {content.length}/{w.limit}
            </p>
          ))}
        </div>
      </div>

      <div className="card p-4">
        <button type="button" className="flex w-full items-center justify-between" onClick={() => setOpenAi((v) => !v)}>
          <h3 className="text-left text-lg font-semibold gradient-text">✨ Generate with AI</h3>
          <span className="text-dark-500">{openAi ? "Hide" : "Show"}</span>
        </button>
        {openAi ? (
          <div className="mt-4 space-y-3">
            <input className="input" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="What is your post about?" />
            <input className="input" value={businessContext} onChange={(e) => setBusinessContext(e.target.value)} placeholder="Your business in one line (optional)" />
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <Select value={tone} onChange={setTone} label="Tone" options={[
                { value: "professional", label: "🎯 Professional" }, { value: "casual-fun", label: "😄 Casual & Fun" }, { value: "urgent", label: "🔥 Urgent & Exciting" }, { value: "warm", label: "💝 Warm & Personal" }, { value: "humorous", label: "😂 Humorous" }, { value: "educational", label: "💡 Educational" }, { value: "inspirational", label: "🙏 Inspirational" }, { value: "promotional", label: "📢 Promotional" }, { value: "storytelling", label: "📖 Storytelling" }
              ]} />
              <Select value={style} onChange={setStyle} label="Style" options={[
                { value: "short", label: "Short & punchy" }, { value: "medium", label: "Medium" }, { value: "long", label: "Long form" }, { value: "bullets", label: "Bullet points" }, { value: "question", label: "Question-based" }, { value: "story", label: "Story format" }
              ]} />
              <Select value={colorTheme} onChange={setColorTheme} label="Color theme" options={["Bold & Red", "Warm & Orange", "Bright & Yellow", "Fresh & Green", "Professional Blue", "Luxury Purple", "Dark & Premium", "Clean & Minimal", "Colorful & Vibrant", "Soft & Pastel", "Earthy & Natural"].map((x) => ({ value: x, label: x }))} />
              <Select value={seasonEvent} onChange={setSeasonEvent} label="Season/Event" options={["No specific event", "Ramadan", "Eid ul Fitr", "Eid ul Adha", "Independence Day", "Cricket Season", "Winter Collection", "Summer Sale", "Back to School", "Valentine's Day", "Father's Day", "Mother's Day", "Christmas", "New Year"].map((x) => ({ value: x, label: x }))} />
              <Select value={audience} onChange={setAudience} label="Target audience" options={["General audience", "Young adults (18-25)", "Professionals", "Mothers & families", "Business owners", "Students", "Seniors"].map((x) => ({ value: x, label: x }))} />
              <Select value={language} onChange={setLanguage} label="Language" options={[{ value: "english", label: "English" }, { value: "urdu", label: "Urdu" }, { value: "roman_urdu", label: "Roman Urdu" }, { value: "bilingual", label: "Bilingual (Urdu + English)" }]} />
              <Select value={hashtags} onChange={setHashtags} label="Hashtag style" options={["None", "Minimal (3-5)", "Moderate (5-10)", "Maximum (10-15)"].map((x) => ({ value: x, label: x }))} />
              <Select value={emojiUsage} onChange={setEmojiUsage} label="Emoji usage" options={["None", "Minimal", "Moderate", "Heavy"].map((x) => ({ value: x, label: x }))} />
            </div>
            <div className="rounded-xl border border-dark-700 bg-dark-900 p-3">
              <p className="mb-2 text-sm text-slate-200">Keywords (optional)</p>
              <input
                className="input"
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key !== "Enter") return;
                  e.preventDefault();
                  const value = keywordInput.trim();
                  if (!value || keywords.length >= 10) return;
                  setKeywords((prev) => [...prev, value]);
                  setKeywordInput("");
                }}
                placeholder="e.g. sale, discount, eid, karachi"
              />
              <div className="mt-2 flex flex-wrap gap-1">
                {keywords.map((k) => (
                  <button key={k} type="button" className="chip" onClick={() => setKeywords((prev) => prev.filter((item) => item !== k))}>{k} ✕</button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-dark-700 bg-dark-900 p-3">
              <div>
                <p className="text-sm text-slate-200">This generation will use approximately 2 credits</p>
                <p className={creditBalance >= 2 ? "text-xs text-emerald-400" : "text-xs text-red-400"}>Your balance: {creditBalance.toLocaleString()} credits</p>
              </div>
              <CreditCostBadge credits={2} balance={creditBalance} />
            </div>
            <button type="button" className="btn-primary w-full py-3" disabled={isGenerating} onClick={() => void generateCaption()}>
              {isGenerating ? "AI is writing your caption..." : "✨ Generate Caption"}
            </button>
            <p className="text-center text-xs text-dark-500">Powered by GPT-4o Mini</p>
          </div>
        ) : null}

        {aiResult ? (
          <div className="mt-4 rounded-xl border border-brand-500/30 bg-brand-500/10 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="badge-purple">AI Suggestion</span>
              <button type="button" className="btn-ghost px-2 py-1 text-xs" onClick={() => void navigator.clipboard.writeText(aiResult)}>📋</button>
            </div>
            <textarea className="input min-h-28" value={aiResult} onChange={(e) => setAiResult(e.target.value)} />
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className="btn-primary text-xs" onClick={() => setContent(aiResult)}>Use This</button>
              <button type="button" className="btn-secondary text-xs" onClick={() => void generateCaption(true)}>Regenerate</button>
              <button type="button" className="btn-ghost text-xs" onClick={() => setTone("professional")}>Try Different Tone</button>
            </div>
            {aiTags.length ? (
              <div className="mt-2 flex flex-wrap gap-1">
                {aiTags.map((tag) => (
                  <span key={tag} className="chip">{tag}</span>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="card p-4">
        <p className="mb-2 text-sm font-semibold text-slate-200">Manual Content Area</p>
        <div className="mb-2 flex gap-2">
          <button type="button" className="btn-ghost px-2 py-1 text-xs" onClick={() => setContent(`${content}**bold**`)}>B</button>
          <button type="button" className="btn-ghost px-2 py-1 text-xs" onClick={() => setContent(`${content}*italic*`)}>I</button>
          <button type="button" className="btn-ghost px-2 py-1 text-xs" onClick={() => setContent(`${content} 😊`)}>😊</button>
        </div>
        <textarea className="input min-h-52" value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write your post content..." />
      </div>

      <div className="card p-4">
        <p className="mb-2 text-sm font-semibold text-slate-200">Attach Image</p>
        <div className="rounded-xl border border-dashed border-brand-500/30 p-4 text-center">
          <input className="input" placeholder="Paste image URL or upload URL" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <button type="button" className="btn-secondary text-xs" onClick={() => onSwitchTab("image")}>Generate AI Image</button>
            <button type="button" className="btn-ghost text-xs" onClick={() => onSwitchTab("template")}>Choose from Templates</button>
          </div>
        </div>
      </div>

      <div className="card p-4">
        <p className="mb-2 text-sm font-semibold text-slate-200">Schedule & Publish</p>
        <div className="flex gap-4 text-sm">
          <label className="flex items-center gap-2"><input type="radio" checked={publishMode === "now"} onChange={() => setPublishMode("now")} /> Publish now</label>
          <label className="flex items-center gap-2"><input type="radio" checked={publishMode === "later"} onChange={() => setPublishMode("later")} /> Schedule for later</label>
        </div>
        {publishMode === "later" ? (
          <input className="input mt-3" type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} />
        ) : null}
        <p className="mt-3 inline-flex rounded-full bg-emerald-500/15 px-3 py-1 text-xs text-emerald-300">💡 Best time to post: 8:30 PM</p>
        <button type="button" className="btn-primary mt-3 w-full" disabled={!content.trim() || !platforms.length || isPublishing} onClick={onSubmit}>
          {isPublishing ? "Publishing..." : publishMode === "later" ? "Schedule Post" : "Publish Now"}
        </button>
      </div>

      <div className="card p-4">
        <details>
          <summary className="cursor-pointer font-semibold text-slate-200">💡 Tips to get better AI results</summary>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-dark-500">
            <li>Be specific — "red leather handbag" not just "bag".</li>
            <li>Mention your target customer.</li>
            <li>Include the action you want — "DM to order", "visit our store".</li>
            <li>Use season/event context for relevance.</li>
            <li>Add urgency if needed — "limited stock", "today only".</li>
            <li>Filling more dropdowns = better results + fewer wasted credits.</li>
          </ul>
        </details>
      </div>
    </div>
  );
}

