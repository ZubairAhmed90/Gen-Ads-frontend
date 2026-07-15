import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { clearAdminToken } from "../../hooks/admin/useAdminAuth";

const nav = [
  { label: "Dashboard", to: "/admin/dashboard", icon: "📊" },
  { label: "Tenants", to: "/admin/tenants", icon: "🏢" },
  { label: "Revenue", to: "/admin/revenue", icon: "💰" },
  { label: "AI Costs", to: "/admin/ai-costs", icon: "🤖" },
  { label: "Feature Flags", to: "/admin/feature-flags", icon: "🚩" },
  { label: "Audit Log", to: "/admin/audit-log", icon: "📜" }
];

export function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const pageTitle = nav.find((x) => location.pathname === x.to || location.pathname.startsWith(`${x.to}/`))?.label ?? "Admin";

  return (
    <div className="flex min-h-screen bg-dark-950 text-slate-100">
      <aside className="fixed inset-y-0 left-0 z-40 w-64 border-r border-red-500/20 bg-dark-900/95 backdrop-blur">
        <div className="flex h-full flex-col p-5">
          <div className="mb-6 border-b border-red-500/20 pb-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-brand-700 font-bold text-white shadow-[0_0_20px_rgba(239,68,68,0.35)]">
                A
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-red-300">GenAds Studio</p>
                <h1 className="text-lg font-bold text-white">Super Admin</h1>
              </div>
            </div>
            <p className="mt-2 text-xs text-dark-500">Restricted access console</p>
          </div>
          <nav className="flex-1 space-y-1.5">
            {nav.map((item) => {
              const active = location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                    active
                      ? "border border-red-500/40 bg-red-500/10 text-red-200 shadow-[0_0_18px_rgba(239,68,68,0.18)]"
                      : "border border-transparent text-dark-500 hover:border-dark-600 hover:bg-dark-800/80 hover:text-slate-200"
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <button
            type="button"
            className="btn-danger w-full"
            onClick={() => {
              clearAdminToken();
              void navigate("/admin/login", { replace: true });
            }}
          >
            Logout Admin
          </button>
        </div>
      </aside>
      <main className="min-h-screen flex-1 pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-red-500/20 bg-dark-900/70 px-6 backdrop-blur">
          <div>
            <p className="text-xs uppercase tracking-widest text-red-300/70">Admin Console</p>
            <h2 className="text-sm font-semibold text-white">{pageTitle}</h2>
          </div>
          <div className="badge-red">Super Admin</div>
        </header>
        <div className="min-h-[calc(100vh-4rem)] bg-dark-950 p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
