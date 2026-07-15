import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useApiUsage } from "../../hooks/developer/useApiUsage";

const tooltipStyle = {
  background: "#1e293b",
  border: "1px solid #334155",
  borderRadius: "12px"
};

export function UsagePage() {
  const usage = useApiUsage();
  const rows = usage.data?.logs ?? [];

  return (
    <div className="animate-fade-in space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="stat-card">
          <p className="text-xs font-semibold uppercase tracking-wide text-dark-500">Total requests (month)</p>
          <p className="text-3xl font-bold text-white">{usage.data?.totalRequests ?? 0}</p>
        </div>
        <div className="stat-card">
          <p className="text-xs font-semibold uppercase tracking-wide text-dark-500">Credits used</p>
          <p className="text-3xl font-bold text-brand-400">{usage.data?.creditsUsed ?? 0}</p>
        </div>
        <div className="stat-card">
          <p className="text-xs font-semibold uppercase tracking-wide text-dark-500">Rate limit status</p>
          <p className="text-sm text-slate-300">Per-plan hourly limits are enforced on the server.</p>
        </div>
      </div>
      <div className="card h-80 p-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={usage.data?.byEndpoint ?? []}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="endpoint" stroke="#94a3b8" tick={{ fontSize: 10 }} />
            <YAxis stroke="#94a3b8" />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar dataKey="requests" fill="#6366f1" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="table-wrapper">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="table-header">
              <th>Timestamp</th>
              <th>Endpoint</th>
              <th>Status</th>
              <th>Response ms</th>
              <th>Credits</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((log) => (
              <tr key={log.id} className="table-row">
                <td className="text-dark-500">{new Date(log.createdAt).toLocaleString()}</td>
                <td className="font-mono text-xs text-slate-300">
                  {log.method} {log.endpoint}
                </td>
                <td>
                  <span className={log.statusCode >= 400 ? "badge-red" : "badge-green"}>{log.statusCode}</span>
                </td>
                <td>{log.responseTimeMs}</td>
                <td className="text-brand-400">{String(log.creditsUsed)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
