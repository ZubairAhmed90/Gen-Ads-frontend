import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useAnalytics } from "../../hooks/post/useAnalytics";

function isoDay(offset: number) {
  const d = new Date(Date.now() + offset * 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

export function AnalyticsPage() {
  const [dateFrom, setDateFrom] = useState(isoDay(-30));
  const [dateTo, setDateTo] = useState(isoDay(0));
  const analytics = useAnalytics(dateFrom, dateTo);

  const cards = useMemo(() => {
    const totals = analytics.data?.totals ?? { reach: 0, likes: 0, comments: 0, shares: 0 };
    const engagement = totals.likes + totals.comments + totals.shares;
    const avgRate = totals.reach > 0 ? ((engagement / totals.reach) * 100).toFixed(2) : "0.00";
    return [
      { label: "Total Reach", value: totals.reach },
      { label: "Likes", value: totals.likes },
      { label: "Comments", value: totals.comments },
      { label: "Shares", value: totals.shares },
      { label: "Avg Engagement Rate", value: `${avgRate}%` }
    ];
  }, [analytics.data?.totals]);

  const tooltipStyle = {
    background: "#1e293b",
    border: "1px solid #334155",
    borderRadius: "12px"
  };

  return (
    <div className="animate-fade-in space-y-4">
      <div className="page-header mb-0">
        <h1 className="page-title">Post Analytics</h1>
        <p className="page-subtitle">Track reach and engagement trends across your connected channels.</p>
      </div>

      <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          className="input"
        />
        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          className="input"
        />
      </div>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">
        {cards.map((card) => (
          <div key={card.label} className="stat-card p-4">
            <div className="text-xs uppercase tracking-wide text-dark-500">{card.label}</div>
            <div className="mt-1 text-lg font-semibold text-slate-100">{card.value}</div>
          </div>
        ))}
      </div>

      <div className="card p-3">
        <h3 className="text-sm font-semibold text-slate-100">Daily Reach Trend</h3>
        <div className="mt-3 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={analytics.data?.trend ?? []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="date" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend />
              <Line type="monotone" dataKey="reach" stroke="#6366f1" strokeWidth={2} />
              <Line type="monotone" dataKey="engagement" stroke="#06b6d4" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card p-3">
        <h3 className="text-sm font-semibold text-slate-100">Engagement by Platform</h3>
        <div className="mt-3 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analytics.data?.platformBreakdown ?? []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="platform" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend />
              <Bar dataKey="likes" fill="#6366f1" />
              <Bar dataKey="comments" fill="#06b6d4" />
              <Bar dataKey="shares" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
