import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useAISettings } from "../../hooks/post/useAISettings";
import type { ImageProvider } from "../../hooks/post/useImageModels";
import { Select } from "../ui/Select";

type Props = {
  providers: ImageProvider[];
  selectedProvider: string;
  selectedModel: string;
  onSelectProvider: (provider: string) => void;
  onSelectModel: (model: string) => void;
  balance: number;
};

const providerMeta: Record<string, { icon: string; tagline: string; badge: string; gradient: string }> = {
  fal_ai: { icon: "F", tagline: "⚡ Fastest generation", badge: "Serverless · Auto-scale", gradient: "from-violet-500 to-indigo-500" },
  modelslab: { icon: "M", tagline: "💰 Lowest cost", badge: "From 2 credits/image", gradient: "from-blue-500 to-cyan-500" },
  google_imagen: { icon: "G", tagline: "🎨 Photorealistic", badge: "Premium quality", gradient: "from-rose-400 via-amber-400 to-blue-500" },
  openai: { icon: "O", tagline: "🏆 Industry standard", badge: "Reliable · Trusted", gradient: "from-emerald-500 to-teal-500" }
};

export function ModelSelector({
  providers,
  selectedProvider,
  selectedModel,
  onSelectProvider,
  onSelectModel,
  balance
}: Props) {
  const [openApiKey, setOpenApiKey] = useState(false);
  const [apiProvider, setApiProvider] = useState("fal_ai");
  const [apiKey, setApiKey] = useState("");
  const aiSettings = useAISettings();
  const currentProvider = useMemo(() => providers.find((provider) => provider.id === selectedProvider) ?? providers[0], [providers, selectedProvider]);
  const currentModel = useMemo(
    () => currentProvider?.models.find((model) => model.id === selectedModel) ?? currentProvider?.models[0],
    [currentProvider?.models, selectedModel]
  );
  const imagesCount = currentModel?.credits ? Math.floor(balance / currentModel.credits) : 0;

  if (!currentProvider || !currentModel) return null;

  function starsForQuality(quality: string) {
    const score = quality === "ultra" ? 5 : quality === "high" ? 4 : quality === "standard" ? 3 : 2;
    return "★★★★★".slice(0, score) + "☆☆☆☆☆".slice(0, 5 - score);
  }

  return (
    <div className="space-y-4">
      <div className="scrollbar-thin-dark flex gap-3 overflow-x-auto">
        {providers.map((provider) => {
          const meta = providerMeta[provider.id] ?? providerMeta.fal_ai;
          return (
            <button
              key={provider.id}
              type="button"
              className={`min-w-[220px] rounded-2xl border p-4 text-left ${selectedProvider === provider.id ? "border-brand-500 bg-brand-500/10" : "border-dark-700 bg-dark-900"}`}
              onClick={() => onSelectProvider(provider.id)}
            >
              <div className={`mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br ${meta.gradient} font-bold text-white`}>
                {meta.icon}
              </div>
              <p className="font-semibold text-white">{provider.name}</p>
              <p className="text-xs text-dark-500">{meta.tagline}</p>
              <p className="mt-1 text-[11px] text-slate-300">{meta.badge}</p>
              <span className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-[10px] ${provider.isConfigured ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"}`}>
                {provider.isConfigured ? "Ready" : "Setup Required"}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {currentProvider.models.map((model) => (
          <button
            key={model.id}
            type="button"
            className={`card-hover relative p-4 text-left ${selectedModel === model.id ? "ring-1 ring-brand-500" : ""}`}
            onClick={() => onSelectModel(model.id)}
          >
            {selectedModel === model.id ? <span className="absolute right-3 top-3 text-brand-300">✓</span> : null}
            {model.recommended ? <span className="badge-green mb-2">Recommended</span> : null}
            <div className="flex items-center justify-between">
              <p className="font-semibold text-white">{model.name}</p>
              <span className="chip text-xs">
                {model.speed === "fast" ? "⚡ Ultra Fast" : model.speed === "medium" ? "🚀 Fast" : "⚖️ Balanced"}
              </span>
            </div>
            <p className="mt-1 text-xs text-amber-300">{starsForQuality(model.quality)}</p>
            <p className="mt-2 text-xs text-dark-500">{model.description}</p>
            <p className="mt-2 text-sm font-semibold text-accent-300">{model.credits} credits</p>
            <p className="text-xs text-dark-500">${model.costUsd.toFixed(3)} / image</p>
          </button>
        ))}
      </div>

      <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dark-700 bg-dark-900/95 p-3">
        <p className="text-sm text-slate-100">
          Selected: <span className="font-semibold">{currentModel.name}</span> by {currentProvider.name}
        </p>
        <span className="badge-amber">💎 {currentModel.credits} credits per image</span>
        <p className="text-xs text-dark-500">
          Your balance: {balance.toLocaleString()} · Enough for ~{imagesCount} images
        </p>
        {!currentProvider.isConfigured ? <p className="text-xs text-amber-300">⚠️ {currentProvider.name} API key required — Setup in Settings</p> : null}
      </div>

      <div className="card p-4">
        <button type="button" className="flex w-full items-center justify-between text-sm font-semibold text-slate-100" onClick={() => setOpenApiKey((v) => !v)}>
          🔑 Use your own API key (reduce credit usage)
          <span className="text-dark-500">{openApiKey ? "Hide" : "Show"}</span>
        </button>
        {openApiKey ? (
          <div className="mt-3 space-y-3">
            <div className="rounded-xl border border-brand-500/20 bg-brand-500/10 p-3 text-xs text-slate-200">
              Connect your own API key to use models directly. You still pay credits, but usually at lower rates.
            </div>
            <Select
              value={apiProvider}
              onChange={setApiProvider}
              options={[
                { value: "fal_ai", label: "fal.ai" },
                { value: "modelslab", label: "ModelsLab" },
                { value: "google_imagen", label: "Google Imagen" }
              ]}
            />
            <input className="input font-mono" type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="Enter provider API key" />
            <a
              className="text-xs text-brand-300 hover:text-brand-200"
              href={apiProvider === "fal_ai" ? "https://fal.ai/dashboard/keys" : apiProvider === "modelslab" ? "https://modelslab.com/dashboard" : "https://aistudio.google.com/apikey"}
              target="_blank"
              rel="noreferrer"
            >
              How to get this key →
            </a>
            <button
              type="button"
              className="btn-primary"
              disabled={aiSettings.saveApiKey.isPending || !apiKey.trim()}
              onClick={async () => {
                try {
                  const result = await aiSettings.saveApiKey.mutateAsync({ provider: apiProvider, apiKey });
                  toast.success(result.message || "Key validated and saved!");
                  setApiKey("");
                } catch (error) {
                  toast.error((error as Error).message || "Invalid key");
                }
              }}
            >
              {aiSettings.saveApiKey.isPending ? "Testing key..." : "Validate & Save"}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

