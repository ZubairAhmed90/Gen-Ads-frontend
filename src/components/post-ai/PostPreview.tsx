import { useMemo, useState } from "react";

type Platform = "facebook" | "instagram" | "linkedin" | "tiktok";

const LIMITS: Record<Platform, number> = {
  facebook: 63206,
  instagram: 2200,
  linkedin: 3000,
  tiktok: 2200
};

type Props = {
  content: string;
  imageUrl?: string;
  selectedPlatforms: Platform[];
};

export function PostPreview({ content, imageUrl, selectedPlatforms }: Props) {
  const [active, setActive] = useState<Platform>(selectedPlatforms[0] ?? "facebook");
  const status = useMemo(() => {
    const limit = LIMITS[active];
    const remaining = limit - content.length;
    if (remaining < 0) return { ok: false, text: "⚠️ Too long" };
    return { ok: true, text: "✅ Looks great!" };
  }, [active, content.length]);

  const tabs: Platform[] = ["facebook", "instagram", "linkedin", "tiktok"];
  return (
    <div className="card h-full p-4">
      <div className="mb-3 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${active === tab ? "bg-brand-500/20 text-brand-300" : "bg-dark-700 text-dark-500"}`}
            onClick={() => setActive(tab)}
          >
            {tab}
          </button>
        ))}
      </div>
      <div className={status.ok ? "mb-3 text-xs text-emerald-400" : "mb-3 text-xs text-amber-400"}>{status.text}</div>

      {active === "facebook" ? (
        <div className="rounded-xl border border-dark-700 bg-dark-800 p-4">
          <div className="mb-3 flex items-center gap-2">
            <div className="h-9 w-9 rounded-full bg-dark-600" />
            <div>
              <p className="text-sm font-semibold text-white">Your Page Name</p>
              <p className="text-xs text-dark-500">Just now</p>
            </div>
          </div>
          <p className="whitespace-pre-wrap text-sm text-slate-200">{content || "Your content preview..."}</p>
          <PreviewImage imageUrl={imageUrl} />
          <p className="mt-3 text-xs text-dark-500">👍 Like · 💬 Comment · ↗️ Share</p>
        </div>
      ) : null}

      {active === "instagram" ? (
        <div className="rounded-xl border border-dark-700 bg-dark-800 p-3">
          <div className="mb-2 flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-dark-600" />
            <p className="text-sm font-semibold text-white">yourbrand</p>
            <p className="ml-auto text-dark-500">...</p>
          </div>
          <div className="aspect-square overflow-hidden rounded-xl border border-dark-700 bg-dark-900">
            {imageUrl ? <img src={imageUrl} alt="preview" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-dark-500">Image preview</div>}
          </div>
          <p className="mt-2 text-xs text-dark-500">♡ 💬 ↗️ ⌁</p>
          <p className="mt-2 whitespace-pre-wrap text-sm text-slate-200"><span className="font-bold">yourbrand</span> {content || "Caption preview..."}</p>
        </div>
      ) : null}

      {active === "linkedin" ? (
        <div className="rounded-xl border border-dark-700 bg-dark-800 p-4">
          <div className="mb-3 flex items-center gap-2">
            <div className="h-9 w-9 rounded-full bg-dark-600" />
            <div>
              <p className="text-sm font-semibold text-white">Your Company</p>
              <p className="text-xs text-dark-500">Promoted · Follow</p>
            </div>
          </div>
          <p className="whitespace-pre-wrap text-sm text-slate-200">{content || "Professional post preview..."}</p>
          <PreviewImage imageUrl={imageUrl} />
          <p className="mt-3 text-xs text-dark-500">👍 · 💬 · ↗️</p>
        </div>
      ) : null}

      {active === "tiktok" ? (
        <div className="mx-auto w-56 rounded-[2rem] border border-dark-600 bg-black p-3">
          <div className="relative aspect-[9/16] overflow-hidden rounded-2xl bg-dark-900">
            {imageUrl ? <img src={imageUrl} alt="preview" className="h-full w-full object-cover opacity-90" /> : null}
            <div className="absolute bottom-3 left-3 right-12 text-xs text-white">
              <p className="font-semibold">@yourbrand</p>
              <p className="line-clamp-3">{content || "Your TikTok caption..."}</p>
            </div>
            <div className="absolute bottom-3 right-2 flex flex-col gap-2 text-white">
              <span>❤️</span>
              <span>💬</span>
              <span>↗️</span>
              <span>🎵</span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function PreviewImage({ imageUrl }: { imageUrl?: string }) {
  if (!imageUrl) {
    return <div className="mt-3 flex h-52 items-center justify-center rounded-xl border border-dark-700 bg-dark-900 text-dark-500">Image placeholder</div>;
  }
  return <img src={imageUrl} alt="preview" className="mt-3 max-h-64 w-full rounded-xl object-cover" />;
}

