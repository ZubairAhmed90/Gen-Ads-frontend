import { useAICosts } from "../../hooks/admin/useAICosts";

interface TenantCostRow {
  tenantId: string;
  cost: number;
}

interface ModelCostRow {
  model: string;
  cost: number;
}

export function AICostsPage() {
  const ai = useAICosts();
  const total = Number(ai.costs.data?.totalSpendCredits ?? 0);
  const byTenant = ((ai.costs.data?.byTenant ?? []) as TenantCostRow[]).sort((a, b) => b.cost - a.cost);
  const byModel = (ai.costs.data?.byModel ?? []) as ModelCostRow[];

  return (
    <div className="animate-fade-in space-y-6">
      <div className="page-header mb-0">
        <h1 className="page-title">AI Costs</h1>
        <p className="page-subtitle">Monitor spend trends, high-usage risk, and model distribution.</p>
      </div>

      <div className="stat-card border border-red-500/25 bg-gradient-to-br from-red-950/40 to-dark-900">
        <p className="text-xs font-semibold uppercase tracking-wide text-red-300/80">Total AI spend this month</p>
        <p className="text-3xl font-bold text-white">PKR {total.toLocaleString()}</p>
      </div>

      <div className="card p-4">
        <h2 className="mb-3 font-semibold text-red-200">High Usage Alerts</h2>
        <ul className="space-y-2 text-sm">
          {(ai.highUsage.data ?? []).map((row) => (
            <li key={row.tenantId} className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-red-200">
              Tenant {row.tenantId} - AI cost {row.aiCost} exceeds 80% of revenue {row.revenue}
            </li>
          ))}
        </ul>
      </div>

      <div className="table-wrapper">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="table-header">
              <th>Tenant</th>
              <th>Cost</th>
            </tr>
          </thead>
          <tbody>
            {byTenant.map((row) => (
              <tr key={row.tenantId} className="table-row">
                <td>{row.tenantId}</td>
                <td>{row.cost}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card p-4">
        <h2 className="mb-2 font-semibold text-red-200">Model Breakdown</h2>
        <ul className="space-y-1 text-sm">
          {byModel.map((row) => (
            <li key={row.model} className="rounded-xl border border-dark-700 bg-dark-900 px-3 py-2">
              {row.model}: {row.cost}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
