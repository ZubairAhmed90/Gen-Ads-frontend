import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import api from "../../lib/axios";
import { getAdminToken } from "../../hooks/admin/useAdminAuth";

function adminHeaders() {
  const token = getAdminToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

interface FeatureFlagRow {
  id: string;
  flag: string;
  enabledForAll: boolean;
  tenantIds: string[];
  config: unknown;
}

export function FeatureFlagsPage() {
  const qc = useQueryClient();
  const [tenantIds, setTenantIds] = useState("");
  const flags = useQuery({
    queryKey: ["admin", "feature-flags"],
    queryFn: async () => {
      const { data } = await api.get("/admin/feature-flags", { headers: adminHeaders() });
      return data as FeatureFlagRow[];
    }
  });
  const update = useMutation({
    mutationFn: async (payload: { flag: string; enabled: boolean; tenantIds: string[] }) => {
      const { data } = await api.patch(`/admin/feature-flags/${payload.flag}`, {
        enabled: payload.enabled,
        tenantIds: payload.tenantIds
      }, { headers: adminHeaders() });
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "feature-flags"] })
  });

  return (
    <div className="animate-fade-in space-y-6">
      <div className="page-header mb-0">
        <h1 className="page-title">Feature Flags</h1>
        <p className="page-subtitle">Control feature rollout globally or for selected tenant IDs.</p>
      </div>

      <div className="card p-4">
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-dark-500">Target Tenant IDs</label>
        <input
          value={tenantIds}
          onChange={(e) => setTenantIds(e.target.value)}
          placeholder="tenant ids comma separated"
          className="input"
        />
      </div>

      <div className="space-y-3">
        {(flags.data ?? []).map((flag) => (
          <div key={flag.id} className="card p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="font-semibold text-white">{flag.flag}</p>
              <span className={flag.enabledForAll ? "badge-green" : "badge-amber"}>
                {flag.enabledForAll ? "Enabled globally" : "Scoped rollout"}
              </span>
            </div>
            <p className="mt-2 text-xs text-dark-500">{JSON.stringify(flag.config)}</p>
            <div className="mt-2 flex gap-2">
              <button type="button" className="btn-primary px-3 py-1.5 text-xs" onClick={() => void update.mutateAsync({ flag: flag.flag, enabled: true, tenantIds: tenantIds.split(",").map((x) => x.trim()).filter(Boolean) })}>
                Enable
              </button>
              <button type="button" className="btn-secondary px-3 py-1.5 text-xs" onClick={() => void update.mutateAsync({ flag: flag.flag, enabled: false, tenantIds: tenantIds.split(",").map((x) => x.trim()).filter(Boolean) })}>
                Disable
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
