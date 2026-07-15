import { Link } from "react-router-dom";
import { useSubscription } from "../hooks/useSubscription";
import { useAuth } from "../hooks/useAuth";
import api from "../lib/axios";
import { useQuery } from "@tanstack/react-query";

type ModuleCard = {
  name: string;
  icon: string;
  active: boolean;
  path: string;
  price: string;
  stats?: { a: string; b: string };
  accent: string;
};

export function DashboardPage() {
  const { user } = useAuth();
  const { data: sub } = useSubscription();
  const { data: credits } = useQuery({
    queryKey: ["credits-balance"],
    queryFn: async () => {
      const { data } = await api.get("/billing/subscription");
      return { balance: data?.plan ? 2000 : 0 };
    }
  });

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const modules: ModuleCard[] = [
    {
      name: "CRM",
      icon: "💬",
      active: true,
      path: "/crm",
      price: "Included",
      stats: { a: "47 contacts", b: "12 open" },
      accent: "border-l-accent-500 from-accent-500/30"
    },
    {
      name: "PostAI",
      icon: "📱",
      active: true,
      path: "/post-ai/calendar",
      price: "Included",
      stats: { a: "5 scheduled", b: "3 platforms" },
      accent: "border-l-purple-500 from-purple-500/30"
    },
    {
      name: "POS",
      icon: "🏪",
      active: false,
      path: "/dashboard",
      price: "From 3,999 PKR/mo",
      accent: "border-l-dark-600"
    },
    {
      name: "ERP",
      icon: "📦",
      active: false,
      path: "/dashboard",
      price: "From 8,999 PKR/mo",
      accent: "border-l-dark-600"
    },
    {
      name: "Health",
      icon: "🏥",
      active: false,
      path: "/dashboard",
      price: "From 5,999 PKR/mo",
      accent: "border-l-dark-600"
    },
    {
      name: "Realty",
      icon: "🏠",
      active: false,
      path: "/dashboard",
      price: "From 4,499 PKR/mo",
      accent: "border-l-dark-600"
    },
    {
      name: "Edu",
      icon: "📚",
      active: false,
      path: "/dashboard",
      price: "From 4,999 PKR/mo",
      accent: "border-l-dark-600"
    },
    {
      name: "HR",
      icon: "👔",
      active: false,
      path: "/dashboard",
      price: "From 2,999 PKR/mo",
      accent: "border-l-dark-600"
    }
  ];

  const balance = typeof credits?.balance === "number" ? credits.balance : 0;

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="text-2xl font-bold gradient-text md:text-3xl">
          {greeting}, {user?.name ?? "there"} 👋
        </h1>
        <p className="page-subtitle">Here&apos;s your business overview</p>
        <p className="mt-2 text-xs text-dark-600">
          Plan: <span className="capitalize text-slate-300">{sub?.plan ?? "starter"}</span>
        </p>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: "Conversations", value: 12, trend: "+12%", up: true, ring: "from-accent-400 to-accent-600" },
          { label: "Posts scheduled", value: 5, trend: "+3%", up: true, ring: "from-purple-400 to-purple-600" },
          { label: "Total contacts", value: 214, trend: "+8%", up: true, ring: "from-emerald-400 to-emerald-600" },
          { label: "Credits", value: balance, trend: "-3%", up: false, ring: "from-amber-400 to-amber-600" }
        ].map((s) => (
          <div key={s.label} className="stat-card">
            <div className={`flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br ${s.ring} text-white shadow-lg`}>
              ●
            </div>
            <p className="text-3xl font-bold text-white">{s.value}</p>
            <p className="text-sm text-dark-500">{s.label}</p>
            <span className={s.up ? "badge-green w-fit" : "badge-red w-fit"}>
              {s.up ? "↑" : "↓"} {s.trend}
            </span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {modules.map((module) =>
          module.active ? (
            <div
              key={module.name}
              className={`card-hover relative overflow-hidden p-5 pl-6 ${module.accent} border-l-4 bg-gradient-to-r to-transparent`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{module.icon}</span>
                  <h3 className="text-lg font-bold text-white">{module.name}</h3>
                </div>
                <span className="badge-green">Active</span>
              </div>
              <p className="mt-2 text-sm text-dark-500">Full module access on your workspace.</p>
              {module.stats ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="chip">{module.stats.a}</span>
                  <span className="chip">{module.stats.b}</span>
                </div>
              ) : null}
              <div className="mt-4">
                <Link to={module.path} className="btn-ghost px-0 text-brand-400 hover:text-brand-300">
                  Open module →
                </Link>
              </div>
            </div>
          ) : (
            <div key={module.name} className="card relative p-5 pl-6 opacity-75">
              <div className={`absolute inset-y-3 left-0 w-1 rounded-full bg-gradient-to-b ${module.accent}`} />
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 grayscale">
                  <span className="text-2xl">{module.icon}</span>
                  <h3 className="text-lg font-semibold text-dark-500">{module.name}</h3>
                </div>
                <span className="badge-red">Locked 🔒</span>
              </div>
              <p className="mt-2 text-sm font-medium text-amber-400">{module.price}</p>
              <button type="button" className="btn-secondary mt-4 w-full">
                Unlock module
              </button>
            </div>
          )
        )}
      </div>
    </div>
  );
}
