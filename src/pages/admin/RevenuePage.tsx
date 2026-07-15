import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "../../lib/axios";
import { getAdminToken } from "../../hooks/admin/useAdminAuth";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

function adminHeaders() {
  const token = getAdminToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function isoDay(offset: number) {
  const d = new Date(Date.now() + offset * 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

interface LtvRow {
  cohort: string;
  arpu: number;
  ltvApprox: number;
}

export function RevenuePage() {
  const [dateFrom, setDateFrom] = useState(isoDay(-180));
  const [dateTo, setDateTo] = useState(isoDay(0));
  const revenue = useQuery({
    queryKey: ["admin", "revenue", dateFrom, dateTo],
    queryFn: async () => {
      const { data } = await api.get("/admin/revenue", {
        headers: adminHeaders(),
        params: { dateFrom, dateTo }
      });
      return data;
    }
  });
  const churn = useQuery({
    queryKey: ["admin", "stats", "revenue-page"],
    queryFn: async () => {
      const { data } = await api.get("/admin/stats", { headers: adminHeaders() });
      return data;
    }
  });

  const ltvRows = useMemo<LtvRow[]>(
    () =>
      (revenue.data?.mrrTrend ?? []).map((x: { month: string; amount: number }) => ({
        cohort: x.month,
        arpu: x.amount,
        ltvApprox: Math.round((x.amount ?? 0) * 6)
      })),
    [revenue.data?.mrrTrend]
  );

  const tooltipStyle = {
    background: "#1e293b",
    border: "1px solid #334155",
    borderRadius: "12px"
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="page-header mb-0">
        <h1 className="page-title">Revenue</h1>
        <p className="page-subtitle">Track MRR, revenue mix, and LTV signals over selected periods.</p>
      </div>

      <div className="card p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="input" />
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="input" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card label="Subscription MRR (PKR)" value={Number(revenue.data?.subscriptionMRR ?? 0).toLocaleString()} />
        <Card label="Credit Purchases (PKR)" value={Number(revenue.data?.creditPurchases ?? 0).toLocaleString()} />
        <Card label="Total Revenue (PKR)" value={Number(revenue.data?.totalRevenue ?? 0).toLocaleString()} />
      </div>

      <div className="card p-4">
        <p className="mb-2 text-sm font-semibold text-red-200/90">MRR Trend</p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={revenue.data?.mrrTrend ?? []}>
              <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
              <XAxis dataKey="month" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={tooltipStyle} />
              <Line dataKey="amount" stroke="#6366f1" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-dark-500">Churn Rate</p>
        <p className="mt-1 text-2xl font-bold text-red-300">{Number(churn.data?.churnRate ?? 0).toFixed(2)}%</p>
      </div>

      <div className="table-wrapper">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="table-header">
              <th>Cohort</th>
              <th>ARPU</th>
              <th>LTV Approx</th>
            </tr>
          </thead>
          <tbody>
            {ltvRows.map((row) => (
              <tr key={row.cohort} className="table-row">
                <td>{row.cohort}</td>
                <td>{row.arpu}</td>
                <td>{row.ltvApprox}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Card({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat-card border border-red-500/20 bg-dark-900/85">
      <p className="text-xs font-semibold uppercase tracking-wide text-red-200/80">{label}</p>
      <p className="text-2xl font-bold text-white">{value}</p>
    </div>
  );
}
