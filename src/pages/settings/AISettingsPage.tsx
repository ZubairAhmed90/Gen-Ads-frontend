import toast from "react-hot-toast";
import { ModelSelector } from "../../components/post-ai/ModelSelector";
import { useAISettings } from "../../hooks/post/useAISettings";
import { useImageModels } from "../../hooks/post/useImageModels";

export function AISettingsPage() {
  const imageModels = useImageModels();
  const aiSettings = useAISettings();
  const providers = imageModels.data?.providers ?? [];
  const provider = aiSettings.settings.data?.defaultImageProvider ?? imageModels.data?.tenantDefault.provider ?? "fal_ai";
  const model = aiSettings.settings.data?.defaultImageModel ?? imageModels.data?.tenantDefault.model ?? "flux_schnell";
  const balance = 2000;

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <h2 className="text-lg font-bold text-white">AI Image Model Settings</h2>
        <p className="mt-1 text-sm text-dark-500">
          Choose your default image generation model. Different models have different costs and quality levels.
        </p>
      </div>

      {providers.length ? (
        <ModelSelector
          providers={providers}
          selectedProvider={provider}
          selectedModel={model}
          onSelectProvider={(selectedProvider) => {
            const firstModel = providers.find((item) => item.id === selectedProvider)?.models[0]?.id;
            void aiSettings.updateDefault.mutateAsync({ provider: selectedProvider, model: firstModel ?? model }).then(() => {
              toast.success("Default model updated");
            }).catch(() => toast.error("Failed to update default model"));
          }}
          onSelectModel={(selectedModel) => {
            void aiSettings.updateDefault.mutateAsync({ provider, model: selectedModel }).then(() => {
              toast.success("Default model updated");
            }).catch(() => toast.error("Failed to update default model"));
          }}
          balance={balance}
        />
      ) : (
        <div className="card p-5 text-dark-500">Loading model providers...</div>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <div className="stat-card">
          <p className="text-xs text-dark-500">Images generated</p>
          <p className="text-2xl font-bold text-white">{aiSettings.settings.data?.imagesGeneratedThisMonth ?? 0}</p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-dark-500">Credits spent on images</p>
          <p className="text-2xl font-bold text-accent-300">{aiSettings.settings.data?.creditsSpentOnImages ?? 0}</p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-dark-500">Most used model</p>
          <p className="text-lg font-semibold text-white">{aiSettings.settings.data?.defaultImageModel ?? "-"}</p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-dark-500">Avg cost per image</p>
          <p className="text-lg font-semibold text-white">~{(() => {
            const spent = Number(aiSettings.settings.data?.creditsSpentOnImages ?? 0);
            const generated = Number(aiSettings.settings.data?.imagesGeneratedThisMonth ?? 0);
            if (!generated) return "0";
            return (spent / generated).toFixed(2);
          })()} credits</p>
        </div>
      </div>

      <div className="table-wrapper">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="table-header">
              <th>Model</th>
              <th>Provider</th>
              <th>Speed</th>
              <th>Quality</th>
              <th>Credits</th>
              <th>Best For</th>
            </tr>
          </thead>
          <tbody>
            {providers.flatMap((item) => item.models.map((modelItem) => ({ providerName: item.name, ...modelItem }))).map((row) => (
              <tr key={`${row.providerName}-${row.id}`} className="table-row">
                <td className="font-semibold text-white">{row.name}</td>
                <td>{row.providerName}</td>
                <td className="capitalize">{row.speed}</td>
                <td>{row.quality === "ultra" ? "★★★★★" : row.quality === "high" ? "★★★★☆" : row.quality === "standard" ? "★★★☆☆" : "★★☆☆☆"}</td>
                <td className="text-accent-300">{row.credits}</td>
                <td className="text-dark-500">{row.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

