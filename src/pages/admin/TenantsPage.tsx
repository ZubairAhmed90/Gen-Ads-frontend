import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTenants } from "../../hooks/admin/useTenants";
import { Select } from "../../components/ui/Select";

interface TenantRow {
  id: string;
  name: string;
  slug: string;
  plan: string;
  status: string;
  mrrPkr: number;
  activeModules: number;
  lastActive: string | null;
  creditWallet?: { balance?: number };
}

export function TenantsPage() {
  const [search, setSearch] = useState("");
  const [plan, setPlan] = useState("");
  const [status, setStatus] = useState("");
  const [module, setModule] = useState("");
  const data = useTenants({ search, plan: plan || undefined, status: status || undefined, module: module || undefined });

  const rows = useMemo(() => (data.tenants.data?.items ?? []) as TenantRow[], [data.tenants.data?.items]);

  return (
    <div className="animate-fade-in space-y-5">
      <div className="page-header mb-0">
        <h1 className="page-title">Tenants</h1>
        <p className="page-subtitle">Search, filter, and inspect tenant health in one place.</p>
      </div>

      <div className="card p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tenant" className="input" />
          <Select
            value={plan}
            onChange={setPlan}
            options={[
              { value: "", label: "All plans" },
              { value: "starter", label: "starter" },
              { value: "growth", label: "growth" },
              { value: "business", label: "business" },
              { value: "enterprise", label: "enterprise" }
            ]}
          />
          <Select
            value={status}
            onChange={setStatus}
            options={[
              { value: "", label: "All status" },
              { value: "active", label: "active" },
              { value: "suspended", label: "suspended" },
              { value: "cancelled", label: "cancelled" }
            ]}
          />
          <input value={module} onChange={(e) => setModule(e.target.value)} placeholder="Module filter" className="input" />
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              const csv = rows
                .map((r) => `${r.name},${r.slug},${r.plan},${r.status},${r.mrrPkr},${r.activeModules}`)
                .join("\n");
              const blob = new Blob([`name,slug,plan,status,mrr,activeModules\n${csv}`], { type: "text/csv" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = "tenants.csv";
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            Export CSV
          </button>
        </div>
      </div>

      <div className="table-wrapper">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="table-header">
              <th>Name</th>
              <th>Plan</th>
              <th>Modules</th>
              <th>MRR (PKR)</th>
              <th>Credits</th>
              <th>Last Active</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="table-row">
                <td>
                  <Link className="text-brand-400 hover:underline" to={`/admin/tenants/${row.id}`}>
                    {row.name}
                  </Link>
                  <p className="text-xs text-dark-500">{row.slug}</p>
                </td>
                <td className="capitalize">{row.plan}</td>
                <td>{row.activeModules}</td>
                <td>{Number(row.mrrPkr ?? 0).toLocaleString()}</td>
                <td>{Number(row.creditWallet?.balance ?? 0).toLocaleString()}</td>
                <td className="text-dark-500">{row.lastActive ? new Date(row.lastActive).toLocaleString() : "-"}</td>
                <td>
                  <span
                    className={
                      row.status === "active"
                        ? "badge-green"
                        : row.status === "suspended"
                          ? "badge-amber"
                          : "badge-red"
                    }
                  >
                    {row.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
