import { useMemo } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { usePlatformStats } from "../../hooks/admin/usePlatformStats";
import api from "../../lib/axios";
import { useQuery } from "@tanstack/react-query";
import { getAdminToken } from "../../hooks/admin/useAdminAuth";

function adminHeaders() {
  const token = getAdminToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

type MrrTrendRow = { month: string; amount: number };

type TenantBreakdownRow = { status: string; _count: { _all: number } };

export function AdminDashboardPage() {
  const stats = usePlatformStats();
  const revenue = useQuery({
    queryKey: ["admin", "revenue", "dashboard"],
    queryFn: async () => {
      const { data } = await api.get("/admin/revenue", { headers: adminHeaders() });
      return data;
    }
  });

  const cards = useMemo(() => {
    const st = stats.data ?? {};
    const rev = revenue.data ?? {};
    const breakdown = (st.tenantsBreakdown ?? []) as TenantBreakdownRow[];
    const activeTenants = breakdown.find((x) => x.status === "active")?._count?._all ?? 0;
    return [
      { label: "Total MRR (PKR)", value: Number(st.totalMRRPkr ?? 0).toLocaleString() },
      { label: "Active Tenants", value: String(activeTenants) },
      { label: "Total AI Cost (PKR eq.)", value: Number(st.totalAIApiCostCredits ?? 0).toLocaleString() },
      {
        label: "Gross Margin %",
        value: (() => {
          const revTotal = Number(rev.totalRevenue ?? 0);
          const ai = Number(st.totalAIApiCostCredits ?? 0);
          const margin = revTotal > 0 ? ((revTotal - ai) / revTotal) * 100 : 0;
          return `${margin.toFixed(2)}%`;
        })()
      }
    ];
  }, [revenue.data, stats.data]);

  const mrrTrend = (revenue.data?.mrrTrend ?? []) as MrrTrendRow[];
  const newTenants = [
    { month: "Last Month", count: stats.data?.newTenants?.lastMonth ?? 0 },
    { month: "This Month", count: stats.data?.newTenants?.thisMonth ?? 0 }
  ];
  const moduleUsage = Object.entries(stats.data?.modulesHeatmap ?? {}).map(([name, value]) => ({ name, value }));
  const aiVsRevenue = mrrTrend.map((x) => ({
    month: x.month,
    revenue: x.amount,
    aiCost: (x.amount ?? 0) * 0.12
  }));

  const tooltipStyle = {
    background: "#1e293b",
    border: "1px solid #334155",
    borderRadius: "12px"
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="page-header">
        <h1 className="page-title">Admin dashboard</h1>
        <p className="page-subtitle">Platform revenue, tenants, and AI spend.</p>
      </div>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="stat-card border border-red-500/25 bg-gradient-to-br from-red-950/40 to-dark-900 shadow-[0_0_24px_rgba(239,68,68,0.12)]"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-red-300/80">{card.label}</p>
            <p className="text-2xl font-bold text-white">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <ChartCard title="MRR Trend (6 months)">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={mrrTrend}>
              <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
              <XAxis dataKey="month" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={tooltipStyle} />
              <Line dataKey="amount" stroke="#6366f1" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="New Tenants">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={newTenants}>
              <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
              <XAxis dataKey="month" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="count" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Module Usage">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={moduleUsage} dataKey="value" nameKey="name" outerRadius={90} label>
                {moduleUsage.map((_, idx) => (
                  <Cell key={idx} fill={["#6366f1", "#06b6d4", "#10b981", "#f59e0b", "#a78bfa"][idx % 5]} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="AI Cost vs Revenue">
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={aiVsRevenue}>
              <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
              <XAxis dataKey="month" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="revenue" stroke="#6366f1" fill="#6366f144" />
              <Area type="monotone" dataKey="aiCost" stroke="#06b6d4" fill="#06b6d444" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card border border-red-500/20 bg-dark-900/90 p-4">
      <p className="mb-3 text-sm font-semibold text-red-200/90">{title}</p>
      {children}
    </div>
  );
}
