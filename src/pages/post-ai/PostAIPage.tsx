import { Link, Outlet, useLocation } from "react-router-dom";

const tabs = [
  { label: "Content Calendar", to: "/post-ai/calendar" },
  { label: "Create Post", to: "/post-ai/create" },
  { label: "Ads Studio", to: "/post-ai/ads" },
  { label: "Analytics", to: "/post-ai/analytics" },
  { label: "Accounts", to: "/post-ai/accounts" }
];

export function PostAIPage() {
  const location = useLocation();
  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">PostAI</h1>
        <p className="page-subtitle">Schedule, publish, and analyze social content.</p>
      </div>
      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active = location.pathname === tab.to;
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className={`rounded-xl border px-4 py-2 text-sm font-medium transition-all ${
                active
                  ? "border-brand-500 bg-brand-600/15 text-brand-400"
                  : "border-dark-600 text-dark-500 hover:border-brand-500/40 hover:text-slate-200"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
      <Outlet />
    </div>
  );
}
