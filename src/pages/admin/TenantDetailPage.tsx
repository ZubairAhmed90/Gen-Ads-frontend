import { useState } from "react";
import { useParams } from "react-router-dom";
import { useTenants } from "../../hooks/admin/useTenants";
import api from "../../lib/axios";
import { getAdminToken } from "../../hooks/admin/useAdminAuth";
import { useQuery } from "@tanstack/react-query";

function adminHeaders() {
  const token = getAdminToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

const tabs = ["modules", "credits", "subscription", "users", "invoices", "audit"] as const;

interface TenantModule {
  id: string;
  module: string;
  isActive: boolean;
  notes?: string | null;
}

interface TenantUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface TenantInvoice {
  id: string;
  amountPkr: number;
  status: string;
}

interface TenantSubscription {
  plan?: string;
  billingCycle?: string;
  status?: string;
  currentPeriodStart?: string;
  currentPeriodEnd?: string;
}

interface TenantCreditWallet {
  balance?: number;
}

interface TenantDetail {
  id: string;
  name: string;
  slug: string;
  plan: string;
  status: string;
  moduleAccess: TenantModule[];
  users: TenantUser[];
  invoices: TenantInvoice[];
  subscription?: TenantSubscription;
  creditWallet?: TenantCreditWallet;
}

interface CreditHistoryRow {
  id: string;
  createdAt: string;
  type: string;
  amount: number;
  balanceAfter: number;
}

interface AdminAuditRow {
  id: string;
  createdAt: string;
  action: string;
  targetId: string;
}

export function TenantDetailPage() {
  const { id = "" } = useParams();
  const tenants = useTenants();
  const detail = tenants.tenantDetail(id);
  const [tab, setTab] = useState<(typeof tabs)[number]>("modules");
  const [reason, setReason] = useState("Admin adjustment");
  const [amount, setAmount] = useState(100);

  const creditHistory = useQuery({
    queryKey: ["admin", "tenant-credits", id],
    queryFn: async () => {
      const { data } = await api.get(`/admin/tenants/${id}/credits`, { headers: adminHeaders() });
      return data as CreditHistoryRow[];
    }
  });

  const audit = useQuery({
    queryKey: ["admin", "tenant-audit", id],
    queryFn: async () => {
      const { data } = await api.get("/admin/audit-log", { headers: adminHeaders(), params: { page: 1, limit: 200 } });
      return (data as AdminAuditRow[]).filter((x) => x.targetId === id);
    }
  });

  const tenant = detail.data as TenantDetail | undefined;
  if (!tenant) return <div className="card p-4">Loading tenant...</div>;

  return (
    <div className="animate-fade-in space-y-6">
      <div className="card p-5">
        <h1 className="text-2xl font-bold text-white">{tenant.name}</h1>
        <p className="mt-1 text-xs text-dark-500">
          slug: {tenant.slug} | plan: {tenant.plan} | status: {tenant.status}
        </p>
      </div>

      <div className="card flex flex-wrap gap-2 p-3">
        {tabs.map((t) => (
          <button
            key={t}
            type="button"
            className={`rounded-xl border px-3 py-1.5 text-sm capitalize transition ${
              tab === t
                ? "border-red-500/40 bg-red-500/10 text-red-200"
                : "border-dark-700 text-dark-500 hover:border-dark-600 hover:text-slate-200"
            }`}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "modules" ? (
        <div className="card p-4">
          <div className="space-y-2">
            {tenant.moduleAccess.map((m) => (
              <div key={m.id} className="flex items-center justify-between rounded-xl border border-dark-700 bg-dark-900 p-3">
                <div>
                  <p className="capitalize text-white">{m.module}</p>
                  <p className="text-xs text-dark-500">{m.notes ?? "-"}</p>
                </div>
                <button
                  type="button"
                  className={m.isActive ? "btn-secondary px-3 py-1.5 text-xs" : "btn-primary px-3 py-1.5 text-xs"}
                  onClick={() => void tenants.overrideModule.mutateAsync({ id, module: m.module, isActive: !m.isActive, notes: "Manual override" })}
                >
                  {m.isActive ? "Disable" : "Enable"}
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {tab === "credits" ? (
        <div className="card p-4">
          <p className="mb-3 text-sm text-slate-200">Balance: {tenant.creditWallet?.balance ?? 0}</p>
          <div className="mb-4 grid grid-cols-1 gap-2 md:grid-cols-3">
            <input value={amount} onChange={(e) => setAmount(Number(e.target.value))} type="number" className="input" />
            <input value={reason} onChange={(e) => setReason(e.target.value)} className="input md:col-span-2" />
            <button
              type="button"
              className="btn-primary md:col-span-3"
              onClick={() => void tenants.grantCredits.mutateAsync({ id, amount, reason })}
            >
              Grant Credits
            </button>
          </div>
          <div className="table-wrapper max-h-72 overflow-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="table-header">
                  <th>Date</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Balance</th>
                </tr>
              </thead>
              <tbody>
                {(creditHistory.data ?? []).map((row) => (
                  <tr key={row.id} className="table-row">
                    <td>{new Date(row.createdAt).toLocaleString()}</td>
                    <td>{row.type}</td>
                    <td>{row.amount}</td>
                    <td>{row.balanceAfter}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {tab === "subscription" ? (
        <div className="card p-4 text-sm">
          <p>Current plan: {tenant.subscription?.plan ?? "-"}</p>
          <p>Billing cycle: {tenant.subscription?.billingCycle ?? "-"}</p>
          <p>Status: {tenant.subscription?.status ?? "-"}</p>
          <p>Period: {tenant.subscription?.currentPeriodStart ? new Date(tenant.subscription.currentPeriodStart).toLocaleDateString() : "-"} - {tenant.subscription?.currentPeriodEnd ? new Date(tenant.subscription.currentPeriodEnd).toLocaleDateString() : "-"}</p>
        </div>
      ) : null}

      {tab === "users" ? (
        <div className="card p-4">
          <ul className="space-y-2">
            {tenant.users.map((u) => (
              <li key={u.id} className="rounded-xl border border-dark-700 bg-dark-900 p-3 text-sm">
                {u.name} ({u.email}) - {u.role}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {tab === "invoices" ? (
        <div className="card p-4">
          <ul className="space-y-2">
            {tenant.invoices.map((inv) => (
              <li key={inv.id} className="rounded-xl border border-dark-700 bg-dark-900 p-3 text-sm">
                INV-{inv.id.slice(-8).toUpperCase()} - PKR {inv.amountPkr} - {inv.status}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {tab === "audit" ? (
        <div className="card p-4">
          <ul className="space-y-2 text-sm">
            {(audit.data ?? []).map((a) => (
              <li key={a.id} className="rounded-xl border border-dark-700 bg-dark-900 p-3">
                {new Date(a.createdAt).toLocaleString()} - {a.action}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
