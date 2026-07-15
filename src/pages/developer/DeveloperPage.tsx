import { Link, Outlet, useLocation } from "react-router-dom";

const tabs = [
  { label: "API Keys", to: "/developer/keys" },
  { label: "Webhooks", to: "/developer/webhooks" },
  { label: "Usage", to: "/developer/usage" },
  { label: "Documentation", to: "/developer/docs" }
];

export function DeveloperPage() {
  const location = useLocation();
  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Developer API</h1>
        <p className="page-subtitle">API keys, webhooks, and integration analytics.</p>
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
