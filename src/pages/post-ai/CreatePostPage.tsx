import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { AIChat, AIChatMessage, ChatMode, createWelcomeMessage, QuickSettings } from "../../components/post-ai/AIChat";
import { PostPublishPanel } from "../../components/post-ai/PostPublishPanel";
import { useImageModels } from "../../hooks/post/useImageModels";
import { usePosts } from "../../hooks/post/usePosts";

type Platform = "facebook" | "instagram" | "linkedin" | "tiktok";

type DraftState = {
  content: string;
  imageUrl: string;
  platforms: Platform[];
  scheduledAt: string;
  sessions: Array<{ id: string; title: string; updatedAt: number; messages: AIChatMessage[] }>;
  activeSessionId: string;
  mode: ChatMode;
  tenantContext: string;
  quickSettings: QuickSettings;
  sessionCreditsUsed: number;
};

const DRAFT_KEY = "genads_studio_post_draft";

export function CreatePostPage() {
  const posts = usePosts();
  const imageModels = useImageModels();
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [platforms, setPlatforms] = useState<Platform[]>(["facebook"]);
  const [scheduledAt, setScheduledAt] = useState("");
  const [mode, setMode] = useState<ChatMode>("caption");
  const [tenantContext, setTenantContext] = useState("");
  const [sessionCreditsUsed, setSessionCreditsUsed] = useState(0);
  const [quickSettings, setQuickSettings] = useState<QuickSettings>({
    platforms: ["facebook"],
    language: "english",
    tone: "professional",
    style: "medium",
    imageProvider: "fal_ai",
    imageModel: "flux_schnell"
  });
  const [sessions, setSessions] = useState<Array<{ id: string; title: string; updatedAt: number; messages: AIChatMessage[] }>>([
    {
      id: "session-1",
      title: "New Post Conversation",
      updatedAt: Date.now(),
      messages: [createWelcomeMessage()]
    }
  ]);
  const [activeSessionId, setActiveSessionId] = useState("session-1");
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [creditBalance, setCreditBalance] = useState(2000);

  const activeSession = useMemo(() => sessions.find((s) => s.id === activeSessionId) ?? sessions[0], [activeSessionId, sessions]);

  useEffect(() => {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return;
    try {
      const draft = JSON.parse(raw) as DraftState;
      setContent(draft.content ?? "");
      setImageUrl(draft.imageUrl ?? "");
      setPlatforms(draft.platforms?.length ? draft.platforms : ["facebook"]);
      setScheduledAt(draft.scheduledAt ?? "");
      if (draft.sessions?.length) {
        setSessions(draft.sessions);
        setActiveSessionId(draft.activeSessionId || draft.sessions[0].id);
      }
      setMode(draft.mode ?? "caption");
      setTenantContext(draft.tenantContext ?? "");
      if (draft.quickSettings) setQuickSettings(draft.quickSettings);
      if (typeof draft.sessionCreditsUsed === "number") setSessionCreditsUsed(draft.sessionCreditsUsed);
      toast.success("Draft restored");
    } catch {
      // Ignore invalid local drafts.
    }
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const draft: DraftState = {
        content,
        imageUrl,
        platforms,
        scheduledAt,
        sessions,
        activeSessionId,
        mode,
        tenantContext,
        quickSettings,
        sessionCreditsUsed
      };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      setLastSaved(new Date().toLocaleTimeString());
    }, 30000);
    return () => window.clearInterval(timer);
  }, [activeSessionId, content, imageUrl, mode, platforms, quickSettings, scheduledAt, sessionCreditsUsed, sessions, tenantContext]);

  useEffect(() => {
    if (!imageModels.data?.tenantDefault) return;
    setQuickSettings((prev) => ({
      ...prev,
      imageProvider: imageModels.data?.tenantDefault.provider as QuickSettings["imageProvider"],
      imageModel: imageModels.data?.tenantDefault.model
    }));
  }, [imageModels.data?.tenantDefault]);

  async function submitPost() {
    try {
      const created = await posts.create.mutateAsync({
        content,
        imageUrl: imageUrl || undefined,
        platforms,
        scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : undefined
      });
      if (!scheduledAt) {
        await posts.publish.mutateAsync((created as { id: string }).id);
      }
      toast.success(scheduledAt ? "Post scheduled" : "Post published");
      setContent("");
      setImageUrl("");
      setPlatforms(["facebook"]);
      setScheduledAt("");
      setSessionCreditsUsed(0);
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      toast.error("Could not publish post");
    }
  }

  function updateActiveSessionMessages(messages: AIChatMessage[]) {
    if (!activeSession) return;
    const firstUser = messages.find((m) => m.role === "user" && m.kind === "text");
    const nextTitle = firstUser ? firstUser.content.slice(0, 42) : activeSession.title;
    setSessions((prev) =>
      prev.map((session) =>
        session.id === activeSession.id
          ? { ...session, messages, updatedAt: Date.now(), title: nextTitle || "New Post Conversation" }
          : session
      )
    );
  }

  function createNewSession() {
    const id = `session-${Date.now()}`;
    const next = { id, title: "New Post Conversation", updatedAt: Date.now(), messages: [createWelcomeMessage()] };
    setSessions((prev) => [next, ...prev].slice(0, 25));
    setActiveSessionId(id);
  }

  function saveDraftNow() {
    const draft: DraftState = {
      content,
      imageUrl,
      platforms,
      scheduledAt,
      sessions,
      activeSessionId,
      mode,
      tenantContext,
      quickSettings,
      sessionCreditsUsed
    };
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    setLastSaved(new Date().toLocaleTimeString());
    toast.success("Draft saved");
  }

  return (
    <div className="animate-fade-in space-y-4">
      <div className="page-header mb-0">
        <h1 className="page-title">Create Post</h1>
        <p className="page-subtitle">Chat with PostAI like ChatGPT, refine naturally, and publish instantly.</p>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-dark-700/50 bg-dark-900/60 px-3 py-2 text-xs">
        <span className="text-dark-500">Active session: {activeSession?.title ?? "New Post Conversation"}</span>
        <div className="ml-auto flex items-center gap-2 text-xs">
          {lastSaved ? <span className="text-dark-500">Draft saved at {lastSaved}</span> : null}
          <button
            type="button"
            className="text-xs text-red-400 hover:text-red-300"
            onClick={() => {
              localStorage.removeItem(DRAFT_KEY);
              setContent("");
              setImageUrl("");
              setPlatforms(["facebook"]);
              setScheduledAt("");
              setSessionCreditsUsed(0);
              setSessions([{ id: "session-1", title: "New Post Conversation", updatedAt: Date.now(), messages: [createWelcomeMessage()] }]);
              setActiveSessionId("session-1");
              setMode("caption");
            }}
          >
            Clear draft
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[60%_40%]">
        <AIChat
          mode={mode}
          onModeChange={setMode}
          messages={activeSession?.messages ?? [createWelcomeMessage()]}
          onMessagesChange={updateActiveSessionMessages}
          settings={quickSettings}
          onSettingsChange={(next) => {
            setQuickSettings(next);
            setPlatforms(next.platforms);
          }}
          tenantContext={tenantContext}
          onTenantContextChange={setTenantContext}
          onUseCaption={setContent}
          onUseImage={setImageUrl}
          onUseTemplate={setContent}
          onCreditsUsed={(credits) => {
            setSessionCreditsUsed((prev) => prev + credits);
            setCreditBalance((prev) => Math.max(0, prev - credits));
          }}
          onCreateNewPost={createNewSession}
        />

        <PostPublishPanel
          content={content}
          imageUrl={imageUrl}
          platforms={platforms}
          scheduledAt={scheduledAt}
          onScheduledAtChange={setScheduledAt}
          onPublishNow={() => void submitPost()}
          onSaveDraft={saveDraftNow}
          isPublishing={posts.create.isPending || posts.publish.isPending}
          sessionCreditsUsed={sessionCreditsUsed}
          creditBalance={creditBalance}
          sessions={sessions.map((session) => ({ id: session.id, title: session.title, updatedAt: session.updatedAt }))}
          activeSessionId={activeSessionId}
          onSessionSwitch={setActiveSessionId}
          options={{
            tone: quickSettings.tone,
            style: quickSettings.style,
            language: quickSettings.language,
            audience: "general"
          }}
          onOptionsChange={(next) =>
            setQuickSettings((prev) => ({
              ...prev,
              tone: next.tone as QuickSettings["tone"],
              style: next.style as QuickSettings["style"],
              language: next.language as QuickSettings["language"]
            }))
          }
        />
      </div>
    </div>
  );
}
