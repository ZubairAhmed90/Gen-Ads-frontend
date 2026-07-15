import { useEffect, useMemo, useState } from "react";

type Props = {
  isGenerating: boolean;
  quality: "standard" | "hd";
  prompt: string;
  onCancel?: () => void;
  compact?: boolean;
};

const COLORS = ["#6366f1", "#06b6d4", "#8b5cf6", "#10b981", "#f59e0b"];
const MESSAGES = [
  { icon: "🧠", text: "AI is analyzing your prompt..." },
  { icon: "🎨", text: "Selecting colors and composition..." },
  { icon: "✨", text: "Generating creative elements..." },
  { icon: "🖼️", text: "Rendering image details..." },
  { icon: "🌟", text: "Applying artistic style..." },
  { icon: "🔮", text: "Enhancing visual quality..." },
  { icon: "💫", text: "Adding finishing touches..." },
  { icon: "🎭", text: "Almost ready..." }
];

const styles = `
@keyframes gradientShift {0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
@keyframes scanLine {0%{top:-2px;opacity:0}10%{opacity:1}90%{opacity:1}100%{top:100%;opacity:0}}
@keyframes float1 {0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(30px,-20px) scale(1.1)}66%{transform:translate(-20px,30px) scale(.9)}}
@keyframes float2 {0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(-40px,20px) scale(1.15)}}
@keyframes float3 {0%,100%{transform:translate(0,0)}50%{transform:translate(25px,-35px) scale(1.05)}}
@keyframes aiPulse {0%,100%{filter:drop-shadow(0 0 8px #6366f1) drop-shadow(0 0 20px #6366f1);transform:scale(1)}50%{filter:drop-shadow(0 0 20px #06b6d4) drop-shadow(0 0 40px #06b6d4);transform:scale(1.1)}}
@keyframes spin {to{transform:rotate(360deg)}}
@keyframes spinReverse {to{transform:rotate(-360deg)}}
@keyframes messageSlide {0%{opacity:0;transform:translateY(8px)}15%{opacity:1;transform:translateY(0)}85%{opacity:1}100%{opacity:0;transform:translateY(-8px)}}
@keyframes progressGlow {0%,100%{box-shadow:0 0 8px #6366f1}50%{box-shadow:0 0 20px #06b6d4,0 0 40px #06b6d4}}
.gradient-bg{background:linear-gradient(135deg,#020617,#0f172a,#1e1040,#0a1628,#020617);background-size:400% 400%;animation:gradientShift 4s ease infinite}
.scan-line{position:absolute;left:0;width:100%;height:2px;background:linear-gradient(90deg,transparent,#6366f1,#06b6d4,#6366f1,transparent);animation:scanLine 2.5s ease-in-out infinite;z-index:10}
.orb-1,.orb-2,.orb-3{position:absolute;border-radius:50%;filter:blur(60px)}
.orb-1{top:10%;left:10%;width:200px;height:200px;background:#6366f1;opacity:.3;animation:float1 6s ease-in-out infinite}
.orb-2{top:30%;right:10%;width:180px;height:180px;background:#06b6d4;opacity:.25;animation:float2 5s ease-in-out infinite}
.orb-3{bottom:15%;left:20%;width:160px;height:160px;background:#8b5cf6;opacity:.2;animation:float3 7s ease-in-out infinite}
.ai-icon{font-size:56px;animation:aiPulse 2s ease-in-out infinite}
.ring-1{width:90px;height:90px;border-radius:50%;border:2px dashed #6366f1;animation:spin 8s linear infinite;position:absolute}
.ring-2{width:115px;height:115px;border-radius:50%;border:1px solid rgba(99,102,241,.3);animation:spinReverse 12s linear infinite;position:absolute}
.ring-3{width:140px;height:140px;border-radius:50%;border:1px dashed rgba(6,182,212,.2);animation:spin 16s linear infinite;position:absolute}
.status-message{animation:messageSlide 2.5s ease-in-out infinite}
.progress-bar-fill{animation:progressGlow 2s ease-in-out infinite}
`;

export function AIImageLoader({ isGenerating, quality, prompt, onCancel, compact = false }: Props) {
  const [litPixels, setLitPixels] = useState<Record<number, string>>({});
  const [messageIndex, setMessageIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const grid = useMemo(() => Array.from({ length: 225 }, (_, i) => i), []);

  useEffect(() => {
    if (!isGenerating) return;
    const timer = window.setInterval(() => {
      setLitPixels((prev) => {
        const next = { ...prev };
        for (let i = 0; i < 5; i += 1) {
          const idx = Math.floor(Math.random() * 225);
          if (next[idx]) delete next[idx];
          else next[idx] = COLORS[Math.floor(Math.random() * COLORS.length)];
        }
        return next;
      });
    }, 80);
    return () => window.clearInterval(timer);
  }, [isGenerating]);

  useEffect(() => {
    if (!isGenerating) return;
    const timer = window.setInterval(() => {
      setMessageIndex((v) => (v + 1) % MESSAGES.length);
    }, 2500);
    return () => window.clearInterval(timer);
  }, [isGenerating]);

  useEffect(() => {
    if (!isGenerating) return;
    const timer = window.setInterval(() => {
      setProgress((p) => {
        if (p >= 90) return 90;
        return Math.min(90, p + (Math.floor(Math.random() * 4) + 2));
      });
    }, 800);
    return () => window.clearInterval(timer);
  }, [isGenerating]);

  useEffect(() => {
    if (!isGenerating) return;
    const timer = window.setInterval(() => setElapsed((v) => v + 1), 1000);
    return () => window.clearInterval(timer);
  }, [isGenerating]);

  if (!isGenerating) return null;
  const mm = String(Math.floor(elapsed / 60)).padStart(1, "0");
  const ss = String(elapsed % 60).padStart(2, "0");
  const message = MESSAGES[messageIndex];

  return (
    <div className={`relative h-full overflow-hidden rounded-2xl border border-dark-700 ${compact ? "min-h-[260px]" : "min-h-[420px]"}`}>
      <style>{styles}</style>
      <div className="gradient-bg absolute inset-0" />
      <div className="scan-line" />
      <div className="orb-1" />
      <div className="orb-2" />
      <div className="orb-3" />

      <div className="absolute right-3 top-3 z-30">
        <span className={quality === "hd" ? "badge-amber" : "badge-blue"}>{quality === "hd" ? "⭐ HD Quality" : "🔵 Standard Quality"}</span>
      </div>

      <div
        className={`absolute inset-x-6 z-20 grid gap-1 ${compact ? "bottom-4" : "bottom-6"}`}
        style={{ gridTemplateColumns: "repeat(15, minmax(0, 1fr))" }}
      >
        {grid.map((px) => (
          <div
            key={px}
            className={`${compact ? "h-3" : "h-4"} rounded-sm transition-opacity duration-500`}
            style={{
              backgroundColor: litPixels[px] ?? "#1f2937",
              opacity: litPixels[px] ? 0.95 : 0.15
            }}
          />
        ))}
      </div>

      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center">
        <div className={`relative ${compact ? "mb-3 h-24 w-24" : "mb-6 h-36 w-36"} flex items-center justify-center`}>
          <div className="ring-3" />
          <div className="ring-2" />
          <div className="ring-1" />
          <span className="ai-icon">✨</span>
        </div>
        <div className="status-message">
          <p className={compact ? "text-xl" : "text-3xl"}>{message.icon}</p>
          <p className={`${compact ? "mt-1 text-sm" : "mt-2 text-lg"} font-semibold text-white`}>{message.text}</p>
          <p className="mt-1 text-xs text-slate-300">
            {quality === "hd" ? "HD quality takes 15-30 seconds" : "Standard quality takes 10-20 seconds"}
          </p>
        </div>

        <div className={`w-full max-w-md rounded-xl border border-dark-600 bg-dark-900/70 ${compact ? "mt-2 p-2" : "mt-4 p-3"}`}>
          <p className="text-xs text-dark-500">Generating:</p>
          <p className="truncate text-sm italic text-slate-300">{prompt.slice(0, 60)}{prompt.length > 60 ? "..." : ""}</p>
        </div>

        <div className={`${compact ? "mt-2" : "mt-4"} w-full max-w-md rounded-full bg-dark-700 p-0.5`}>
          <div className="progress-bar-fill h-1.5 rounded-full bg-gradient-brand transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <p className="absolute bottom-3 left-3 z-30 text-xs text-dark-500">
        {quality === "hd" ? "Est. 15-30 seconds" : "Est. 10-20 seconds"} · {mm}:{ss} elapsed...
      </p>
      {onCancel ? (
        <button type="button" className="btn-ghost absolute bottom-3 right-3 z-30 px-3 py-1 text-xs" onClick={onCancel}>
          Cancel Generation
        </button>
      ) : null}
    </div>
  );
}

