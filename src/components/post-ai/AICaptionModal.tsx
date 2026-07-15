import { useState } from "react";
import api from "../../lib/axios";
import { Select } from "../ui/Select";

type Props = {
  onClose: () => void;
  onUse: (caption: string) => void;
};

export function AICaptionModal({ onClose, onUse }: Props) {
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("professional");
  const [language, setLanguage] = useState("english");
  const [keywords, setKeywords] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const topicOk = topic.trim().length > 0;
  const hasResult = result.trim().length > 0;

  async function generate() {
    setLoading(true);
    try {
      const { data } = await api.post<{
        caption: string;
        hashtags: string[];
      }>("/ai/post/caption", {
        topic,
        tone,
        language,
        platform: "instagram",
        businessDescription: "GenAds Studio customer content",
        keywords: keywords
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean)
      });
      setResult(`${data.caption}\n\n${data.hashtags.join(" ")}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-950/80 p-4 backdrop-blur-sm">
      <div className="card w-full max-w-2xl p-5">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-slate-100">AI Caption Generator</h2>
            <p className="mt-1 text-sm text-dark-500">
              Generate platform-ready captions with tone and language controls.
            </p>
          </div>
          <span className="badge-purple">Post AI</span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-dark-500">Topic</label>
            <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="E.g. Eid sale launch, new branch opening, service highlight" className="input" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-dark-500">Tone</label>
            <Select
              value={tone}
              onChange={setTone}
              options={[
                { value: "professional", label: "Professional" },
                { value: "friendly", label: "Friendly" },
                { value: "bold", label: "Bold" }
              ]}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-dark-500">Language</label>
            <Select
              value={language}
              onChange={setLanguage}
              options={[
                { value: "english", label: "English" },
                { value: "urdu", label: "Urdu" },
                { value: "roman_urdu", label: "Roman Urdu" }
              ]}
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-dark-500">Keywords</label>
            <input
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              placeholder="sale, discount, delivery, Lahore"
              className="input"
            />
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-1 flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wide text-dark-500">Generated Result</label>
            {hasResult ? <span className="badge-green">Ready to use</span> : null}
          </div>
          <textarea
            value={result}
            onChange={(e) => setResult(e.target.value)}
            rows={8}
            className="input"
            placeholder="Generated caption and hashtags will appear here..."
          />
          {hasResult ? (
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                className="btn-ghost px-3 py-1.5 text-xs"
                onClick={async () => {
                  await navigator.clipboard.writeText(result);
                }}
              >
                Copy
              </button>
              <button
                type="button"
                className="btn-secondary px-3 py-1.5 text-xs"
                onClick={() => {
                  const lines = result.split("\n").filter(Boolean);
                  setResult(lines.filter((line) => !line.trim().startsWith("#")).join("\n"));
                }}
              >
                Remove Hashtags
              </button>
            </div>
          ) : null}
        </div>

        <div className="mt-5 flex flex-wrap justify-between gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Close
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => void generate()}
              disabled={loading || !topicOk}
            >
              {loading ? "Generating..." : hasResult ? "Regenerate" : "Generate"}
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={() => onUse(result)}
              disabled={!hasResult}
            >
              Use Caption
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
