import { useState } from "react";
import toast from "react-hot-toast";
import { useApiKeys } from "../../hooks/developer/useApiKeys";
import { DeleteConfirmModal } from "../../components/shared/DeleteConfirmModal";

const AVAILABLE_SCOPES = ["messages:send", "contacts:read", "contacts:write", "ai:use", "webhooks:manage"] as const;

export function ApiKeysPage() {
  const { keys, create, revoke, rotate } = useApiKeys();
  const [name, setName] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [scopes, setScopes] = useState<string[]>(["messages:send"]);
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<{ id: string; name: string } | null>(null);

  const keyRows = keys.data ?? [];

  function scopeBadge(scope: string) {
    if (scope === "messages:send") return "badge-blue";
    if (scope === "contacts:read") return "badge-green";
    if (scope === "ai:use") return "badge-purple";
    if (scope === "webhooks:manage") return "badge-amber";
    return "badge-blue";
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div className="card p-6">
        <h3 className="text-lg font-bold text-white">Create API key</h3>
        <input className="input mt-4" placeholder="Key name" value={name} onChange={(e) => setName(e.target.value)} />
        <input type="date" className="input mt-3" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
        <div className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-3">
          {AVAILABLE_SCOPES.map((scope) => (
            <label key={scope} className="flex items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={scopes.includes(scope)}
                onChange={() =>
                  setScopes((prev) => (prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope]))
                }
                className="rounded border-dark-600 bg-dark-800 text-brand-500"
              />
              {scope}
            </label>
          ))}
        </div>
        <button
          type="button"
          className="btn-primary mt-4"
          onClick={async () => {
            const data = await create.mutateAsync({
              name,
              scopes,
              expiresAt: expiresAt || undefined
            });
            setCreatedKey(data.fullKey ?? null);
            setName("");
          }}
        >
          Create key
        </button>
        {createdKey ? (
          <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">
            <p className="font-semibold">Save this key — it will not be shown again.</p>
            <p className="mt-2 break-all font-mono text-xs">{createdKey}</p>
          </div>
        ) : null}
      </div>

      <div className="table-wrapper">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="table-header">
              <th>Name</th>
              <th>Prefix</th>
              <th>Scopes</th>
              <th>Created</th>
              <th>Last used</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {keyRows.map((key) => (
              <tr key={key.id} className="table-row">
                <td className="font-semibold text-white">{key.name}</td>
                <td>
                  <span className="font-mono text-accent-400 bg-dark-900 px-2 py-1 rounded-lg text-xs">{`${key.keyPrefix}****`}</span>
                </td>
                <td>
                  <div className="flex flex-wrap gap-1">
                    {(key.scopes ?? []).map((scope) => (
                      <span key={`${key.id}-${scope}`} className={scopeBadge(scope)}>
                        {scope}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="text-dark-500 text-sm">{new Date(key.createdAt).toLocaleString()}</td>
                <td className="text-dark-500 text-sm">{key.lastUsedAt ? new Date(key.lastUsedAt).toLocaleString() : <span className="text-red-400">Never</span>}</td>
                <td>
                  <span className={key.isActive ? "badge-green" : "badge-red"}>{key.isActive ? "Active" : "Revoked"}</span>
                </td>
                <td>
                  <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="btn-secondary rounded-lg px-3 py-1.5 text-sm"
                    title="Rotate Key"
                    onClick={async () => {
                      await rotate.mutateAsync(key.id);
                      toast.success("API key rotated");
                    }}
                  >
                    ↻
                  </button>
                  <button
                    type="button"
                    className="btn-danger rounded-lg px-3 py-1.5 text-sm"
                    title="Revoke Key"
                    onClick={() => setRevokeTarget({ id: key.id, name: key.name })}
                  >
                    🗑
                  </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!keys.isLoading && keyRows.length === 0 ? (
        <div className="card py-14 text-center">
          <p className="text-4xl">🔑</p>
          <p className="mt-3 text-lg font-semibold text-white">No API keys yet</p>
          <p className="mt-1 text-sm text-dark-500">Create a key to start authenticating API requests.</p>
          <button type="button" className="btn-primary mt-4" onClick={() => void create.mutateAsync({ name: "Default Key", scopes: ["messages:send"] })}>
            Create API Key
          </button>
        </div>
      ) : null}

      <DeleteConfirmModal
        isOpen={Boolean(revokeTarget)}
        onClose={() => setRevokeTarget(null)}
        onConfirm={() => {
          if (!revokeTarget) return;
          void revoke.mutateAsync(revokeTarget.id).then(() => {
            toast.success("API key revoked");
            setRevokeTarget(null);
          });
        }}
        title="API Key"
        description="This will permanently revoke this key and integrations using it will fail."
        itemName={revokeTarget?.name ?? ""}
        isLoading={revoke.isPending}
      />
    </div>
  );
}
