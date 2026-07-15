import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import api from "../../lib/axios";
import { getAdminToken } from "../../hooks/admin/useAdminAuth";

function adminHeaders() {
  const token = getAdminToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

interface AuditRow {
  id: string;
  createdAt: string;
  adminId: string;
  action: string;
  targetType: string;
  targetId: string;
  metadata: unknown;
}

function isoDay(offset: number) {
  const d = new Date(Date.now() + offset * 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

export function AuditLogPage() {
  const [action, setAction] = useState("");
  const [from, setFrom] = useState(isoDay(-30));
  const [to, setTo] = useState(isoDay(0));
  const audit = useQuery({
    queryKey: ["admin", "audit", action, from, to],
    queryFn: async () => {
      const { data } = await api.get("/admin/audit-log", {
        headers: adminHeaders(),
        params: { action: action || undefined, from, to, page: 1, limit: 100 }
      });
      return data as AuditRow[];
    }
  });

  return (
    <div className="animate-fade-in space-y-6">
      <div className="page-header mb-0">
        <h1 className="page-title">Audit Log</h1>
        <p className="page-subtitle">Review admin actions with date and action-level filtering.</p>
      </div>

      <div className="card p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <input value={action} onChange={(e) => setAction(e.target.value)} placeholder="Action filter" className="input" />
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="input" />
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="input" />
        </div>
      </div>

      <div className="table-wrapper overflow-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="table-header">
              <th>Timestamp</th>
              <th>Admin</th>
              <th>Action</th>
              <th>Target</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {(audit.data ?? []).map((row) => (
              <tr key={row.id} className="table-row">
                <td>{new Date(row.createdAt).toLocaleString()}</td>
                <td>{row.adminId}</td>
                <td>
                  <span className="badge-purple">{row.action}</span>
                </td>
                <td>{row.targetType}:{row.targetId}</td>
                <td className="max-w-lg truncate text-xs text-dark-500">{JSON.stringify(row.metadata)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
