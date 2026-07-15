import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { usePostAIChat } from "../../hooks/post/usePostAIChat";
import { AIImageLoader } from "./AIImageLoader";

export type Platform = "facebook" | "instagram" | "linkedin" | "tiktok";
export type ChatMode = "caption" | "image" | "template";

export type AIChatMessage =
  | { id: string; role: "assistant"; kind: "welcome"; createdAt: string }
  | { id: string; role: "user"; kind: "text"; content: string; createdAt: string }
  | {
      id: string;
      role: "assistant";
      kind: "text";
      content: string;
      createdAt: string;
      followUpSuggestions?: string[];
    }
  | {
      id: string;
      role: "assistant";
      kind: "caption_result";
      content: string;
      createdAt: string;
      creditsUsed: number;
      followUpSuggestions?: string[];
    }
  | {
      id: string;
      role: "assistant";
      kind: "image_result";
      content: string;
      createdAt: string;
      imageUrl: string;
      model?: string;
      provider?: string;
      creditsUsed: number;
      followUpSuggestions?: string[];
    }
  | {
      id: string;
      role: "assistant";
      kind: "template_list";
      content: string;
      createdAt: string;
      creditsUsed: number;
      templates: Array<{ id: string; title: string; category: string; content: string }>;
      followUpSuggestions?: string[];
    }
  | {
      id: string;
      role: "assistant";
      kind: "loading";
      content: string;
      createdAt: string;
      mode: ChatMode;
    };

export type QuickSettings = {
  platforms: Platform[];
  language: "english" | "urdu" | "roman_urdu";
  tone: "professional" | "casual" | "funny" | "promotional" | "informative" | "inspirational";
  style: "short" | "medium" | "long" | "bullets";
  imageProvider?: "fal_ai" | "modelslab" | "google_imagen" | "openai";
  imageModel?: string;
};

type Props = {
  mode: ChatMode;
  onModeChange: (mode: ChatMode) => void;
  messages: AIChatMessage[];
  onMessagesChange: (messages: AIChatMessage[]) => void;
  settings: QuickSettings;
  onSettingsChange: (settings: QuickSettings) => void;
  tenantContext: string;
  onTenantContextChange: (value: string) => void;
  onUseCaption: (caption: string) => void;
  onUseImage: (imageUrl: string) => void;
  onUseTemplate: (caption: string) => void;
  onCreditsUsed: (credits: number) => void;
  onCreateNewPost: () => void;
};

const PLACEHOLDERS = [
  "Write an Eid sale post...",
  "Create a caption for my product...",
  "Generate a LinkedIn post about...",
  "Make an image of...",
  "Use the Ramadan template..."
];

const STARTER_CHIPS: Array<{ label: string; prompt: string; mode?: ChatMode }> = [
  { label: "🛍️ Sale announcement", prompt: "Write a sale announcement post for my clothing brand in Pakistan.", mode: "caption" },
  { label: "🎊 Eid/Holiday post", prompt: "Write an Eid holiday promo post with emojis and hashtags.", mode: "caption" },
  { label: "📦 Product launch", prompt: "Create a product launch caption for our new skincare line.", mode: "caption" },
  { label: "💼 Professional update", prompt: "Generate a professional LinkedIn update about our company milestone.", mode: "caption" },
  { label: "🎨 Generate an image", prompt: "Generate an image for an Eid sale campaign poster.", mode: "image" },
  { label: "📋 Use a template", prompt: "Show me templates for a fashion business promotion.", mode: "template" }
];

const FOLLOW_UP_DEFAULT = [
  "Make it shorter",
  "Make it more exciting",
  "Add more emojis",
  "Make it in Urdu",
  "Change to casual tone",
  "Add a call to action"
];

export function createWelcomeMessage(): AIChatMessage {
  return { id: `welcome-${Date.now()}`, role: "assistant", kind: "welcome", createdAt: new Date().toISOString() };
}

export function AIChat(props: Props) {
  const {
    mode,
    onModeChange,
    messages,
    onMessagesChange,
    settings,
    onSettingsChange,
    tenantContext,
    onTenantContextChange,
    onUseCaption,
    onUseImage,
    onUseTemplate,
    onCreditsUsed,
    onCreateNewPost
  } = props;
  const postChat = usePostAIChat();
  const [input, setInput] = useState("");
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const feedRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);

  const placeholder = PLACEHOLDERS[placeholderIndex];

  useEffect(() => {
    const id = window.setInterval(() => {
      setPlaceholderIndex((i) => (i + 1) % PLACEHOLDERS.length);
    }, 3000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!feedRef.current) return;
    feedRef.current.scrollTop = feedRef.current.scrollHeight;
  }, [messages, postChat.isPending]);

  useEffect(() => {
    const onPointer = (event: PointerEvent) => {
      if (!settingsRef.current?.contains(event.target as Node)) setShowSettings(false);
    };
    document.addEventListener("pointerdown", onPointer, true);
    return () => document.removeEventListener("pointerdown", onPointer, true);
  }, []);

  const history = useMemo(
    () =>
      messages
        .filter((m) => m.kind !== "loading" && m.kind !== "welcome")
        .map((m) => ({
          role: m.role,
          content: m.kind === "text" || m.kind === "caption_result" || m.kind === "template_list" || m.kind === "image_result" ? m.content : ""
        }))
        .filter((m) => m.content.trim())
        .slice(-10),
    [messages]
  );

  async function sendPrompt(rawPrompt?: string) {
    const prompt = (rawPrompt ?? input).trim();
    if (!prompt || postChat.isPending) return;

    const now = new Date().toISOString();
    const userMessage: AIChatMessage = { id: `u-${Date.now()}`, role: "user", kind: "text", content: prompt, createdAt: now };
    const loadingMessage: AIChatMessage = {
      id: `l-${Date.now()}`,
      role: "assistant",
      kind: "loading",
      content: "Thinking...",
      createdAt: now,
      mode
    };
    const next = [...messages, userMessage, loadingMessage];
    onMessagesChange(next);
    setInput("");

    try {
      const response = await postChat.mutateAsync({
        message: attachedImage ? `${prompt}\nReference image attached by user.` : prompt,
        history,
        mode,
        platforms: settings.platforms,
        tenantContext: `${tenantContext}\nTone:${settings.tone}\nStyle:${settings.style}\nLanguage:${settings.language}`,
        provider: settings.imageProvider,
        model: settings.imageModel
      });
      onCreditsUsed(response.creditsUsed ?? 0);

      const base = next.filter((m) => m.id !== loadingMessage.id);
      let aiMessage: AIChatMessage;
      if (response.type === "image" && response.imageUrl) {
        aiMessage = {
          id: `a-${Date.now()}`,
          role: "assistant",
          kind: "image_result",
          content: response.content,
          imageUrl: response.imageUrl,
          createdAt: new Date().toISOString(),
          model: response.model,
          provider: response.provider,
          creditsUsed: response.creditsUsed,
          followUpSuggestions: response.followUpSuggestions
        };
      } else if (response.type === "template_list") {
        aiMessage = {
          id: `a-${Date.now()}`,
          role: "assistant",
          kind: "template_list",
          content: response.content,
          createdAt: new Date().toISOString(),
          creditsUsed: response.creditsUsed,
          templates: response.templates ?? [],
          followUpSuggestions: response.followUpSuggestions
        };
      } else if (response.type === "caption") {
        aiMessage = {
          id: `a-${Date.now()}`,
          role: "assistant",
          kind: "caption_result",
          content: response.content,
          createdAt: new Date().toISOString(),
          creditsUsed: response.creditsUsed,
          followUpSuggestions: response.followUpSuggestions
        };
      } else {
        aiMessage = {
          id: `a-${Date.now()}`,
          role: "assistant",
          kind: "text",
          content: response.content,
          createdAt: new Date().toISOString(),
          followUpSuggestions: response.followUpSuggestions
        };
      }
      onMessagesChange([...base, aiMessage]);
    } catch (error) {
      const msg =
        typeof error === "object" &&
        error &&
        "response" in error &&
        typeof (error as { response?: { data?: { message?: string } } }).response?.data?.message === "string"
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
          : "PostAI request failed";
      toast.error(msg ?? "PostAI request failed");
      onMessagesChange(next.filter((m) => m.id !== loadingMessage.id));
    }
  }

  const onlyWelcome = messages.length === 1 && messages[0]?.kind === "welcome";

  return (
    <div className="card flex h-full min-h-[78vh] flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-dark-700/60 px-4 py-3">
        <div>
          <h2 className="text-base font-semibold text-slate-100">✨ PostAI Assistant</h2>
          <p className="text-xs text-dark-500">Talk naturally, refine with follow-ups, publish faster.</p>
        </div>
        <button type="button" className="btn-secondary px-3 py-1.5 text-xs" onClick={onCreateNewPost}>
          New Post
        </button>
      </div>

      <div className="flex flex-wrap gap-2 px-4 pt-3">
        {[
          { id: "caption", label: "✍️ Caption" },
          { id: "image", label: "🎨 Image" },
          { id: "template", label: "📋 Template" }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${mode === tab.id ? "bg-gradient-brand text-white" : "bg-dark-700 text-dark-500"}`}
            onClick={() => onModeChange(tab.id as ChatMode)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div ref={feedRef} className="mt-3 flex-1 space-y-4 overflow-auto bg-dark-950 px-4 py-4">
        {messages.map((message) => (
          <ChatMessageItem
            key={message.id}
            message={message}
            onUseCaption={onUseCaption}
            onUseImage={onUseImage}
            onUseTemplate={onUseTemplate}
            onTryAgain={(text) => void sendPrompt(text)}
            onRefine={(text) => setInput(text)}
          />
        ))}

        {onlyWelcome ? (
          <div className="flex flex-wrap gap-2">
            {STARTER_CHIPS.map((chip) => (
              <button
                key={chip.label}
                type="button"
                className="rounded-full border border-dark-600 bg-dark-800 px-3 py-1.5 text-xs text-slate-200 transition hover:border-brand-500/40"
                onClick={() => {
                  if (chip.mode) onModeChange(chip.mode);
                  void sendPrompt(chip.prompt);
                }}
              >
                {chip.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="border-t border-dark-700/60 p-4">
        <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
          {(["facebook", "instagram", "linkedin", "tiktok"] as Platform[]).map((platform) => {
            const active = settings.platforms.includes(platform);
            return (
              <button
                key={platform}
                type="button"
                className={`rounded-full border px-2.5 py-1 ${active ? "border-brand-500 bg-brand-500/15 text-brand-300" : "border-dark-600 bg-dark-800 text-dark-500"}`}
                onClick={() => {
                  const next = active
                    ? settings.platforms.filter((p) => p !== platform)
                    : [...settings.platforms, platform];
                  onSettingsChange({ ...settings, platforms: next.length ? next : ["facebook"] });
                }}
              >
                {platform.slice(0, 2).toUpperCase()}
              </button>
            );
          })}
          <span className="ml-1 text-dark-500">Posting to: {settings.platforms.join(", ")}</span>
          <button type="button" className="ml-auto btn-ghost px-2 py-1 text-xs" onClick={() => setShowSettings((v) => !v)}>
            ⚙️ Settings
          </button>
        </div>

        <div className="mb-2">
          <input
            className="input text-xs"
            value={tenantContext}
            onChange={(event) => onTenantContextChange(event.target.value)}
            placeholder="Business context (optional): brand, audience, offer..."
          />
        </div>

        {attachedImage ? (
          <div className="mb-2 flex items-center gap-2 rounded-xl border border-dark-600 bg-dark-800 p-2">
            <img src={attachedImage} alt="attachment" className="h-12 w-12 rounded-lg object-cover" />
            <span className="text-xs text-dark-500">Reference image attached</span>
            <button type="button" className="ml-auto btn-ghost px-2 py-1 text-xs" onClick={() => setAttachedImage(null)}>
              ✕
            </button>
          </div>
        ) : null}

        <div className="relative flex items-end gap-2 rounded-2xl border border-dark-600 bg-dark-800 p-2 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20">
          <button
            type="button"
            className="btn-ghost h-9 w-9 shrink-0 p-0 text-base"
            title="Attach image"
            onClick={() => fileInputRef.current?.click()}
          >
            📎
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              setAttachedImage(URL.createObjectURL(file));
            }}
          />
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={placeholder}
            rows={1}
            className="max-h-28 min-h-[40px] flex-1 resize-none bg-transparent px-1 py-2 text-sm text-slate-100 outline-none placeholder:text-dark-500"
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                void sendPrompt();
              }
            }}
          />
          <button
            type="button"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-white disabled:opacity-60"
            disabled={postChat.isPending || !input.trim()}
            onClick={() => void sendPrompt()}
          >
            {postChat.isPending ? "…" : "➜"}
          </button>
        </div>

        <div ref={settingsRef} className="relative">
          {showSettings ? (
            <div className="absolute bottom-2 right-0 z-30 w-72 rounded-xl border border-dark-600 bg-dark-900 p-3 shadow-2xl">
              <p className="mb-2 text-sm font-semibold text-slate-100">Quick Settings</p>
              <div className="mb-3">
                <p className="mb-1 text-xs text-dark-500">Platforms</p>
                <div className="flex flex-wrap gap-1">
                  {(["facebook", "instagram", "linkedin", "tiktok"] as Platform[]).map((platform) => {
                    const active = settings.platforms.includes(platform);
                    return (
                      <button
                        key={platform}
                        type="button"
                        className={`rounded-lg border px-2 py-1 text-xs ${active ? "border-brand-500 bg-brand-500/15 text-brand-300" : "border-dark-600 text-dark-500"}`}
                        onClick={() => {
                          const next = active
                            ? settings.platforms.filter((p) => p !== platform)
                            : [...settings.platforms, platform];
                          onSettingsChange({ ...settings, platforms: next.length ? next : ["facebook"] });
                        }}
                      >
                        {platform.slice(0, 2).toUpperCase()}
                        {active ? " ✓" : ""}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="mb-3">
                <p className="mb-1 text-xs text-dark-500">Language</p>
                <div className="flex gap-2 text-xs">
                  {(["english", "urdu", "roman_urdu"] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      className={`rounded-full px-2 py-1 ${settings.language === lang ? "bg-brand-500/15 text-brand-300" : "bg-dark-800 text-dark-500"}`}
                      onClick={() => onSettingsChange({ ...settings, language: lang })}
                    >
                      {lang === "roman_urdu" ? "Roman Urdu" : lang[0].toUpperCase() + lang.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mb-3">
                <p className="mb-1 text-xs text-dark-500">Tone</p>
                <select
                  className="input py-2 text-xs"
                  value={settings.tone}
                  onChange={(event) => onSettingsChange({ ...settings, tone: event.target.value as QuickSettings["tone"] })}
                >
                  <option value="professional">Professional</option>
                  <option value="casual">Casual</option>
                  <option value="funny">Funny</option>
                  <option value="promotional">Promotional</option>
                  <option value="informative">Informative</option>
                  <option value="inspirational">Inspirational</option>
                </select>
              </div>
              <button type="button" className="btn-secondary w-full py-1.5 text-xs" onClick={() => setShowSettings(false)}>
                Done
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function ChatMessageItem(props: {
  message: AIChatMessage;
  onUseCaption: (caption: string) => void;
  onUseImage: (imageUrl: string) => void;
  onUseTemplate: (caption: string) => void;
  onTryAgain: (text: string) => void;
  onRefine: (text: string) => void;
}) {
  const { message, onUseCaption, onUseImage, onUseTemplate, onTryAgain, onRefine } = props;
  const [editedCaption, setEditedCaption] = useState(message.kind === "caption_result" ? message.content : "");

  if (message.kind === "welcome") {
    return (
      <div className="animate-slide-up rounded-2xl border border-dark-700 bg-dark-800 p-4 text-sm text-slate-100">
        <p className="font-semibold">✨ Hi! I&apos;m your PostAI Assistant</p>
        <p className="mt-2 text-dark-500">Tell me what you want to post about and I&apos;ll create it for you instantly.</p>
        <ul className="mt-2 list-disc space-y-1 pl-4 text-dark-500">
          <li>&quot;Write an Eid sale post for my clothing brand&quot;</li>
          <li>&quot;Create a caption for my new product launch, fun tone&quot;</li>
          <li>&quot;Generate a professional post for LinkedIn about our company milestone&quot;</li>
        </ul>
        <p className="mt-2 text-dark-500">Just describe what you need! 💬</p>
      </div>
    );
  }

  if (message.kind === "loading") {
    return (
      <div className="max-w-[92%] animate-slide-up">
        <div className="mb-1 flex items-center gap-2 text-[11px] text-dark-500">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-brand text-white">✨</span>
          <span>PostAI</span>
        </div>
        <div className="rounded-2xl rounded-tl-none bg-dark-800 p-3">
          {message.mode === "image" ? (
            <AIImageLoader isGenerating quality="standard" prompt={message.content} compact />
          ) : (
            <div className="flex gap-1.5">
              {[0, 1, 2].map((n) => (
                <span key={n} className="h-2 w-2 animate-bounce rounded-full bg-brand-500" style={{ animationDelay: `${n * 0.15}s` }} />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (message.role === "user") {
    return (
      <div className="ml-auto max-w-[85%] animate-slide-up">
        <div className="rounded-2xl rounded-tr-none bg-brand-600 px-4 py-3 text-sm text-white">{message.content}</div>
        <p className="mt-1 text-right text-[10px] text-dark-500">{new Date(message.createdAt).toLocaleTimeString()}</p>
      </div>
    );
  }

  if (message.kind === "caption_result") {
    const suggestions = message.followUpSuggestions?.length ? message.followUpSuggestions : FOLLOW_UP_DEFAULT;
    return (
      <div className="max-w-[92%] animate-slide-up">
        <div className="mb-1 flex items-center gap-2 text-[11px] text-dark-500">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-brand text-white">✨</span>
          <span>PostAI</span>
        </div>
        <div className="rounded-2xl rounded-tl-none bg-dark-800 p-3">
          <p className="text-sm text-slate-100">Here&apos;s your caption! 🎉</p>
          <textarea className="input mt-3 min-h-32 text-sm" value={editedCaption} onChange={(event) => setEditedCaption(event.target.value)} />
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className="btn-primary px-3 py-1.5 text-xs" onClick={() => onUseCaption(editedCaption)}>📋 Use This</button>
            <button type="button" className="btn-secondary px-3 py-1.5 text-xs" onClick={() => onTryAgain("Regenerate this caption with a fresh style.")}>🔄 Try Again</button>
            <button type="button" className="btn-ghost px-3 py-1.5 text-xs" onClick={() => onRefine(`Refine this caption:\n${editedCaption}`)}>✏️ Edit</button>
            <button type="button" className="btn-ghost px-3 py-1.5 text-xs" onClick={() => onUseCaption(editedCaption)}>📤 Post to Platforms</button>
          </div>
          <p className="mt-2 text-xs text-dark-500">💎 {message.creditsUsed} credits used</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {suggestions.map((chip) => (
              <button key={chip} type="button" className="rounded-full border border-dark-600 bg-dark-700 px-2.5 py-1 text-[11px] text-slate-200" onClick={() => onTryAgain(chip)}>
                {chip}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (message.kind === "image_result") {
    const suggestions = message.followUpSuggestions?.length ? message.followUpSuggestions : ["Make background darker", "Make it more vibrant", "Add text overlay"];
    return (
      <div className="max-w-[92%] animate-slide-up">
        <div className="mb-1 flex items-center gap-2 text-[11px] text-dark-500">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-brand text-white">✨</span>
          <span>PostAI</span>
        </div>
        <div className="rounded-2xl rounded-tl-none bg-dark-800 p-3">
          <p className="text-sm text-slate-100">Here&apos;s your image! 🎨</p>
          <img src={message.imageUrl} alt="AI generated" className="mt-3 h-64 w-full rounded-xl object-cover" />
          <p className="mt-2 text-xs text-dark-500">
            Model: {message.model ?? "default"} {message.provider ? `· ${message.provider}` : ""} · {message.creditsUsed} credits used
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className="btn-primary px-3 py-1.5 text-xs" onClick={() => onUseImage(message.imageUrl)}>✅ Use Image</button>
            <button type="button" className="btn-secondary px-3 py-1.5 text-xs" onClick={() => onTryAgain("Regenerate this image with a fresh composition.")}>🔄 Regenerate</button>
            <a href={message.imageUrl} download className="btn-ghost px-3 py-1.5 text-xs">⬇️ Download</a>
            <button type="button" className="btn-ghost px-3 py-1.5 text-xs" onClick={() => onRefine("Refine this generated image with improved style and polish.")}>✏️ Refine...</button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {suggestions.map((chip) => (
              <button key={chip} type="button" className="rounded-full border border-dark-600 bg-dark-700 px-2.5 py-1 text-[11px] text-slate-200" onClick={() => onTryAgain(chip)}>
                {chip}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (message.kind === "template_list") {
    return (
      <div className="max-w-[92%] animate-slide-up">
        <div className="mb-1 flex items-center gap-2 text-[11px] text-dark-500">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-brand text-white">✨</span>
          <span>PostAI</span>
        </div>
        <div className="rounded-2xl rounded-tl-none bg-dark-800 p-3">
          <p className="text-sm text-slate-100">{message.content}</p>
          <div className="mt-3 grid gap-2">
            {message.templates.map((template) => (
              <button key={template.id} type="button" className="rounded-xl border border-dark-600 bg-dark-700 p-3 text-left transition hover:border-brand-500/50" onClick={() => onUseTemplate(template.content)}>
                <p className="text-sm font-semibold text-slate-100">{template.title}</p>
                <p className="text-xs text-dark-500">{template.category}</p>
                <p className="mt-1 text-xs text-slate-300">{template.content}</p>
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-dark-500">💎 {message.creditsUsed} credits used</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[92%] animate-slide-up">
      <div className="mb-1 flex items-center gap-2 text-[11px] text-dark-500">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-brand text-white">✨</span>
        <span>PostAI</span>
      </div>
      <div className="rounded-2xl rounded-tl-none bg-dark-800 p-3 text-sm text-slate-100">{message.content}</div>
    </div>
  );
}

