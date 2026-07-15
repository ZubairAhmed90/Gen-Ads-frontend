import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import api from "../../lib/axios";
import { useImageModels } from "../../hooks/post/useImageModels";
import { Select } from "../ui/Select";
import { AIImageLoader } from "./AIImageLoader";
import { CreditCostBadge } from "./CreditCostBadge";
import { ModelSelector } from "./ModelSelector";

type Quality = "standard" | "hd";
type Mode = "new" | "redesign" | "text-only";

type Props = {
  imageUrl: string;
  onImageGenerated: (url: string) => void;
  balance: number;
};

const STYLE_OPTIONS = [
  "Realistic Photo", "Digital Art", "Illustration", "Minimalist", "Cinematic", "3D Render",
  "Social Media Ready", "Poster Design", "Product Shot", "Corporate Clean", "Vibrant & Bold", "Natural & Earthy"
];

export function ImageStudio({ imageUrl, onImageGenerated, balance }: Props) {
  const imageModels = useImageModels();
  const [mode, setMode] = useState<Mode>("new");
  const [quality, setQuality] = useState<Quality>("standard");
  const [subject, setSubject] = useState("");
  const [style, setStyle] = useState(STYLE_OPTIONS[0]);
  const [colorTheme, setColorTheme] = useState("Professional Blue");
  const [ratio, setRatio] = useState("Instagram Square (1:1)");
  const [textOverlay, setTextOverlay] = useState(false);
  const [overlayText, setOverlayText] = useState("");
  const [mood, setMood] = useState("Happy & Bright");
  const [lighting, setLighting] = useState("Natural sunlight");
  const [customPrompt, setCustomPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(imageUrl || null);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [selectedProvider, setSelectedProvider] = useState("fal_ai");
  const [selectedModel, setSelectedModel] = useState("flux_schnell");
  const [showModelSelector, setShowModelSelector] = useState(false);
  const [generationMeta, setGenerationMeta] = useState<{ provider: string; model: string; creditsUsed: number; generationTimeMs: number } | null>(null);

  const provider = useMemo(
    () => imageModels.data?.providers.find((item) => item.id === selectedProvider) ?? imageModels.data?.providers[0],
    [imageModels.data?.providers, selectedProvider]
  );
  const model = useMemo(
    () => provider?.models.find((item) => item.id === selectedModel) ?? provider?.models[0],
    [provider?.models, selectedModel]
  );

  const cost = mode === "text-only" ? 5 : model?.credits ?? (quality === "hd" ? 25 : 10);
  const autoPrompt = useMemo(() => {
    const chunks = [
      `A ${style.toLowerCase()} image of ${subject || "a branded social media visual"}`,
      `Color theme: ${colorTheme}`,
      `Mood: ${mood}`,
      `Lighting: ${lighting}`,
      `Aspect ratio: ${ratio}`
    ];
    if (textOverlay && overlayText) chunks.push(`Include text overlay: "${overlayText}"`);
    return chunks.join(". ");
  }, [colorTheme, lighting, mood, overlayText, ratio, style, subject, textOverlay]);

  const promptToSend = customPrompt || autoPrompt;

  useEffect(() => {
    if (!imageModels.data) return;
    if (!imageModels.data.tenantDefault) return;
    setSelectedProvider(imageModels.data.tenantDefault.provider);
    setSelectedModel(imageModels.data.tenantDefault.model);
  }, [imageModels.data]);

  function ratioToSize(input: string): { width: number; height: number } {
    if (input.includes("9:16")) return { width: 1024, height: 1792 };
    if (input.includes("1.91:1")) return { width: 1792, height: 1024 };
    return { width: 1024, height: 1024 };
  }

  async function generateImage() {
    if (balance < cost) {
      toast.error("Insufficient credits");
      return;
    }
    setGenerationError(null);
    setIsGenerating(true);
    try {
      const { data } = await api.post<{ imageUrl?: string; url?: string }>("/ai/post/image", {
        prompt: promptToSend,
        quality,
        provider: selectedProvider,
        model: selectedModel,
        ...ratioToSize(ratio)
      });
      const url = data.imageUrl ?? data.url ?? "";
      if (!url) throw new Error("No image url in response");
      setGeneratedImage(url);
      setGenerationMeta({
        provider: (data as { provider?: string }).provider ?? selectedProvider,
        model: (data as { model?: string }).model ?? selectedModel,
        creditsUsed: (data as { creditsUsed?: number }).creditsUsed ?? cost,
        generationTimeMs: (data as { generationTimeMs?: number }).generationTimeMs ?? 0
      });
      onImageGenerated(url);
      toast.success("Image generated");
    } catch {
      setGenerationError("Could not generate image. Try adjusting prompt and retry.");
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[55%_45%]">
      <div className="space-y-4">
        <div className="card p-4">
          <div className="mb-3 flex gap-2">
            {[
              { id: "new", label: "🆕 Generate New" },
              { id: "redesign", label: "🔄 Redesign Existing" },
              { id: "text-only", label: "✏️ Text Change Only" }
            ].map((tab) => (
              <button key={tab.id} type="button" className={`rounded-xl px-3 py-1.5 text-xs ${mode === tab.id ? "bg-brand-500/20 text-brand-300" : "bg-dark-700 text-dark-500"}`} onClick={() => setMode(tab.id as Mode)}>
                {tab.label}
              </button>
            ))}
          </div>
          <div className="mb-3 rounded-xl border border-dark-700 bg-dark-900 p-3">
            <button type="button" className="flex w-full items-center justify-between text-sm font-semibold text-slate-100" onClick={() => setShowModelSelector((v) => !v)}>
              Model: {model?.name ?? "Loading..."} · {cost} credits
              <span className="text-dark-500">{showModelSelector ? "Hide" : "Show"}</span>
            </button>
            {showModelSelector && imageModels.data ? (
              <div className="mt-3">
                <ModelSelector
                  providers={imageModels.data.providers}
                  selectedProvider={selectedProvider}
                  selectedModel={selectedModel}
                  onSelectProvider={(providerId) => {
                    setSelectedProvider(providerId);
                    const first = imageModels.data?.providers.find((p) => p.id === providerId)?.models[0]?.id;
                    if (first) setSelectedModel(first);
                  }}
                  onSelectModel={setSelectedModel}
                  balance={balance}
                />
              </div>
            ) : null}
          </div>

          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-dark-500">What should be in the image?</label>
          <input className="input" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. A beautiful Pakistani woman wearing traditional clothes" />

          <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
            {STYLE_OPTIONS.map((item) => (
              <button key={item} type="button" className={`rounded-xl border p-2 text-xs ${style === item ? "border-brand-500 bg-brand-500/10 text-brand-300" : "border-dark-600 bg-dark-900 text-slate-300"}`} onClick={() => setStyle(item)}>
                {item}
              </button>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            <Select value={colorTheme} onChange={setColorTheme} label="Color theme" options={["Bold & Red", "Warm & Orange", "Bright & Yellow", "Fresh & Green", "Professional Blue", "Luxury Purple", "Dark & Premium", "Clean & Minimal", "Colorful & Vibrant", "Soft & Pastel", "Earthy & Natural"].map((x) => ({ value: x, label: x }))} />
            <Select value={ratio} onChange={setRatio} label="Image ratio" options={["Instagram Square (1:1)", "Instagram Story (9:16)", "Facebook Post (1.91:1)", "LinkedIn (1.91:1)", "TikTok (9:16)"].map((x) => ({ value: x, label: x }))} />
            <Select value={mood} onChange={setMood} label="Mood" options={["Happy & Bright", "Dramatic", "Soft & Dreamy", "Bold & Energetic", "Calm & Peaceful", "Mysterious"].map((x) => ({ value: x, label: x }))} />
            <Select value={lighting} onChange={setLighting} label="Lighting" options={["Natural sunlight", "Studio", "Golden hour", "Neon/Night", "Dark & moody"].map((x) => ({ value: x, label: x }))} />
          </div>

          <div className="mt-3 rounded-xl border border-dark-700 bg-dark-900 p-3">
            <label className="flex items-center gap-2 text-sm text-slate-200">
              <input type="checkbox" checked={textOverlay} onChange={(e) => setTextOverlay(e.target.checked)} />
              Text overlay
            </label>
            {textOverlay ? <input className="input mt-2" placeholder="Overlay text" value={overlayText} onChange={(e) => setOverlayText(e.target.value)} /> : null}
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            <button type="button" className={`rounded-xl border p-3 text-left ${quality === "standard" ? "border-brand-500 bg-brand-500/10" : "border-dark-700 bg-dark-900"}`} onClick={() => setQuality("standard")}>
              <p className="font-semibold text-white">Standard (10 credits)</p>
              <p className="text-xs text-dark-500">GPT Image 1 — faster</p>
            </button>
            <button type="button" className={`rounded-xl border p-3 text-left ${quality === "hd" ? "border-amber-500 bg-amber-500/10" : "border-dark-700 bg-dark-900"}`} onClick={() => setQuality("hd")}>
              <p className="font-semibold text-white">HD (25 credits)</p>
              <p className="text-xs text-dark-500">DALL-E 3 — highest quality</p>
            </button>
          </div>

          <div className="mt-3 rounded-xl border border-dark-700 bg-dark-900 p-3">
            <p className="text-xs text-dark-500">Your prompt</p>
            <textarea value={customPrompt || autoPrompt} onChange={(e) => setCustomPrompt(e.target.value)} className="input mt-2 min-h-24" />
          </div>

          <div className="mt-3 flex items-center justify-between">
            <CreditCostBadge credits={cost} balance={balance} />
            <button type="button" className="btn-primary" disabled={isGenerating || !promptToSend.trim() || balance < cost || !provider?.isConfigured} onClick={() => void generateImage()}>
              🎨 Generate Image ({cost} credits)
            </button>
          </div>
          {!provider?.isConfigured ? <p className="mt-2 text-xs text-amber-300">Selected provider is not configured. Add API key in Settings.</p> : null}
        </div>
      </div>

      <div className="card p-4">
        {!generatedImage && !isGenerating && !generationError ? (
          <div className="flex h-full min-h-[420px] flex-col items-center justify-center rounded-2xl border border-dashed border-brand-500/20 text-center">
            <p className="text-4xl">🖼️</p>
            <p className="mt-3 font-semibold text-slate-100">Your generated image will appear here</p>
            <p className="mt-1 text-sm text-dark-500">Fill in the options and click Generate</p>
          </div>
        ) : null}

        {isGenerating ? <AIImageLoader isGenerating={isGenerating} quality={quality} prompt={promptToSend} onCancel={() => setIsGenerating(false)} /> : null}

        {generationError ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4">
            <p className="font-semibold text-red-300">Generation failed</p>
            <p className="mt-1 text-sm text-red-200">{generationError}</p>
            <button type="button" className="btn-danger mt-3" onClick={() => void generateImage()}>Try Again</button>
          </div>
        ) : null}

        {generatedImage && !isGenerating ? (
          <div className="animate-fade-in transition-opacity duration-500">
            <img src={generatedImage} alt="Generated" className="h-[360px] w-full rounded-xl object-cover" />
            {generationMeta ? (
              <p className="mt-2 text-xs text-dark-500">
                Generated with {generationMeta.model} by {generationMeta.provider} · {(generationMeta.generationTimeMs / 1000).toFixed(1)}s · {generationMeta.creditsUsed} credits used
              </p>
            ) : null}
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className="btn-primary" onClick={() => onImageGenerated(generatedImage)}>✅ Use in Post</button>
              <a href={generatedImage} download className="btn-secondary">⬇️ Download</a>
              <button type="button" className="btn-ghost" onClick={() => void generateImage()}>🔄 Regenerate</button>
              <button type="button" className="btn-ghost" onClick={() => setCustomPrompt(promptToSend)}>✏️ Edit Prompt</button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

