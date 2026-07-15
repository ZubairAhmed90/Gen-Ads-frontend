import { useMemo, useState } from "react";

type Platform = "facebook" | "instagram" | "linkedin" | "tiktok";
type Template = {
  id: number;
  name: string;
  category: string;
  gradient: string;
  platforms: Platform[];
  caption: string;
  fields: string[];
};

const TEMPLATES: Template[] = [
  { id: 1, name: "Flash Sale Announcement", category: "Sales", gradient: "from-red-600 to-orange-500", platforms: ["facebook", "instagram"], caption: "🔥 FLASH SALE ALERT!\n[X]% OFF on [Product]!\nLimited time — ends [Date]!\nShop now: [Link]\n#Sale #Pakistan #[YourBrand]", fields: ["X (discount %)", "Product", "Date", "Link", "YourBrand"] },
  { id: 2, name: "Eid Mubarak Greeting", category: "Eid", gradient: "from-yellow-600 to-amber-400", platforms: ["facebook", "instagram", "linkedin"], caption: "عید مبارک! 🌙✨\nWishing you and your family a blessed Eid!\nMay this Eid bring joy, peace and prosperity.\n[Brand] family 💝\n#EidMubarak #Pakistan", fields: ["Brand"] },
  { id: 3, name: "Eid Sale", category: "Eid", gradient: "from-green-600 to-yellow-500", platforms: ["facebook", "instagram"], caption: "🎊 EID SPECIAL OFFER!\nCelebrate Eid with [X]% OFF!\nValid till [Date]\nOrder now: [Link]\n#EidSale #[YourBrand] #Pakistan", fields: ["X (discount %)", "Date", "Link", "YourBrand"] },
  { id: 4, name: "New Product Launch", category: "Product Launch", gradient: "from-blue-600 to-purple-600", platforms: ["facebook", "instagram", "linkedin"], caption: "🚀 INTRODUCING [Product Name]!\n[One line about the product]\nKey features:\n✅ [Feature 1]\n✅ [Feature 2]\n✅ [Feature 3]\nAvailable now: [Link]\n#NewLaunch #[YourBrand]", fields: ["Product Name", "One line about the product", "Feature 1", "Feature 2", "Feature 3", "Link", "YourBrand"] },
  { id: 5, name: "Ramadan Kareem", category: "Ramadan", gradient: "from-purple-800 to-indigo-600", platforms: ["facebook", "instagram"], caption: "رمضان کریم 🌙\nMay this holy month bring you peace, blessings and joy!\n[Brand] wishes you and your loved ones a blessed Ramadan.\n#RamadanKareem #Pakistan #[Brand]", fields: ["Brand"] },
  { id: 6, name: "Weekend Special", category: "Sales", gradient: "from-purple-600 to-pink-500", platforms: ["facebook", "instagram"], caption: "🎉 WEEKEND SPECIAL!\nThis weekend only — [X]% OFF!\n[Product/Service]\nDon't miss out — offer ends Sunday!\n[Link]\n#WeekendSale #[YourBrand]", fields: ["X (discount %)", "Product/Service", "Link", "YourBrand"] },
  { id: 7, name: "Customer Review", category: "Customer Love", gradient: "from-amber-500 to-orange-400", platforms: ["facebook", "instagram", "linkedin"], caption: "⭐⭐⭐⭐⭐ What our customers say!\n\"[Customer review text]\"\n— [Customer Name]\nThank you for your love! 💝\n[Brand] #CustomerLove #Reviews", fields: ["Customer review text", "Customer Name", "Brand"] },
  { id: 8, name: "Independence Day", category: "Pakistan", gradient: "from-green-700 to-green-500", platforms: ["facebook", "instagram"], caption: "🇵🇰 یومِ آزادی مبارک!\nHappy Independence Day Pakistan! 🌟\n14 August — A day to celebrate freedom!\n[Brand] is proud to be Pakistani! 💚\n#PakistanZindabad #14August", fields: ["Brand"] },
  { id: 9, name: "Business Milestone", category: "Business", gradient: "from-slate-700 to-slate-500", platforms: ["facebook", "linkedin"], caption: "🏆 BIG MILESTONE!\nWe just reached [Achievement]!\nThis wouldn't be possible without YOU — our amazing customers!\nThank you from the entire [Brand] team! 🙏\n#Milestone #[Brand] #Grateful", fields: ["Achievement", "Brand"] },
  { id: 10, name: "Tip of the Day", category: "Tips", gradient: "from-cyan-600 to-blue-500", platforms: ["facebook", "instagram", "linkedin"], caption: "💡 TIP OF THE DAY!\n[Your tip here]\n[2-3 more lines of helpful info]\nFollow [Brand] for more tips!\n#Tips #[Category] #[YourBrand]", fields: ["Your tip here", "2-3 more lines of helpful info", "Brand", "Category", "YourBrand"] },
  { id: 11, name: "Before & After", category: "Product Launch", gradient: "from-teal-600 to-green-500", platforms: ["facebook", "instagram"], caption: "😱 BEFORE vs AFTER!\n[Product/Service] results speak for themselves!\n✨ [Key benefit 1]\n✨ [Key benefit 2]\nTry it yourself: [Link]\n#BeforeAfter #[YourBrand]", fields: ["Product/Service", "Key benefit 1", "Key benefit 2", "Link", "YourBrand"] },
  { id: 12, name: "Team Introduction", category: "Business", gradient: "from-blue-700 to-indigo-600", platforms: ["facebook", "linkedin"], caption: "👋 Meet the team behind [Brand]!\n[Team member name] — [Role]\n\"[Short quote from team member]\"\nWe're passionate about [what you do]!\n#TeamSpotlight #[Brand] #MeetTheTeam", fields: ["Brand", "Team member name", "Role", "Short quote from team member", "what you do"] }
];

const CATEGORIES = ["All", "Sales", "Events", "Product Launch", "Business", "Ramadan", "Eid", "Pakistan", "Announcements", "Tips", "Success", "Customer Love"];

type Props = {
  onUseTemplate: (caption: string, platforms: Platform[]) => void;
  onEnhanceWithAi: (caption: string) => void;
};

export function TemplateLibrary({ onUseTemplate, onEnhanceWithAi }: Props) {
  const [category, setCategory] = useState("All");
  const [selected, setSelected] = useState<Template | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});

  const filtered = useMemo(
    () => (category === "All" ? TEMPLATES : TEMPLATES.filter((t) => t.category === category)),
    [category]
  );

  function applyTemplate(raw: string, map: Record<string, string>) {
    let next = raw;
    Object.entries(map).forEach(([key, value]) => {
      next = next.replaceAll(`[${key}]`, value || `[${key}]`);
    });
    return next;
  }

  const previewCaption = selected ? applyTemplate(selected.caption, values) : "";

  return (
    <div className="space-y-4">
      <div className="scrollbar-thin-dark flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => (
          <button key={cat} type="button" className={`rounded-full px-3 py-1.5 text-xs ${category === cat ? "bg-brand-500/20 text-brand-300" : "bg-dark-700 text-dark-500"}`} onClick={() => setCategory(cat)}>
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((template) => (
          <div key={template.id} className="card-hover group p-4">
            <div className={`mb-3 h-14 w-14 rounded-xl bg-gradient-to-br ${template.gradient}`} />
            <p className="font-semibold text-white">{template.name}</p>
            <p className="mt-1 text-xs text-dark-500">{template.category}</p>
            <div className="mt-2 flex flex-wrap gap-1">
              {template.platforms.map((platform) => (
                <span key={platform} className="chip text-[10px] uppercase">{platform}</span>
              ))}
            </div>
            <button type="button" className="btn-primary mt-3 w-full py-1.5 text-xs opacity-90 group-hover:opacity-100" onClick={() => {
              setSelected(template);
              const defaults: Record<string, string> = {};
              template.fields.forEach((f) => { defaults[f] = ""; });
              setValues(defaults);
            }}>
              Use Template
            </button>
          </div>
        ))}
      </div>

      {selected ? (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="card w-full max-w-5xl p-6">
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[220px_1fr]">
              <div className={`h-[200px] rounded-2xl bg-gradient-to-br ${selected.gradient}`} />
              <div>
                <h3 className="text-lg font-bold text-white">{selected.name}</h3>
                <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
                  {selected.fields.map((field) => (
                    <input key={field} className="input" placeholder={field} value={values[field] ?? ""} onChange={(e) => setValues((prev) => ({ ...prev, [field]: e.target.value }))} />
                  ))}
                </div>
                <div className="mt-4 rounded-xl border border-dark-700 bg-dark-900 p-3">
                  <p className="text-xs text-dark-500">Caption preview</p>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-slate-200">{previewCaption}</p>
                </div>
                <div className="mt-5 flex flex-wrap justify-end gap-2">
                  <button type="button" className="btn-ghost" onClick={() => setSelected(null)}>Close</button>
                  <button type="button" className="btn-secondary" onClick={() => {
                    onUseTemplate(previewCaption, selected.platforms);
                    setSelected(null);
                  }}>
                    Use As-Is (0 credits)
                  </button>
                  <button type="button" className="btn-primary" onClick={() => {
                    onEnhanceWithAi(previewCaption);
                    setSelected(null);
                  }}>
                    Enhance with AI (1 credit)
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

