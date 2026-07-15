import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { CreateBroadcastModal } from "../../components/crm/CreateBroadcastModal";
import api from "../../lib/axios";
import { Select } from "../../components/ui/Select";
import { DeleteConfirmModal } from "../../components/shared/DeleteConfirmModal";

type BroadcastRow = {
  id: string;
  name: string;
  status: "draft" | "scheduled" | "sending" | "sent" | "failed";
  scheduledAt: string | null;
  statsJson?: { sent?: number; failed?: number; delivered?: number; total?: number };
};

type Paginated<T> = { items: T[]; total: number; page: number; limit: number };

function statusBadge(status: BroadcastRow["status"]): string {
  switch (status) {
    case "sent":
      return "badge-green";
    case "scheduled":
      return "badge-blue";
    case "sending":
      return "badge-amber";
    case "failed":
      return "badge-red";
    default:
      return "badge-purple";
  }
}

export function BroadcastsPage() {
  const [page, setPage] = useState(1);
  const [openCreate, setOpenCreate] = useState(false);
  const [status, setStatus] = useState("");
  const [cancelTarget, setCancelTarget] = useState<BroadcastRow | null>(null);

  const query = useQuery({
    queryKey: ["crm", "broadcasts", page, status],
    queryFn: async () => {
      const { data } = await api.get<Paginated<BroadcastRow>>("/crm/broadcasts", {
        params: { page, limit: 20, status: status || undefined }
      });
      return data;
    }
  });

  const totalPages = useMemo(() => {
    if (!query.data) return 1;
    return Math.max(1, Math.ceil(query.data.total / query.data.limit));
  }, [query.data]);

  const items = query.data?.items ?? [];
  const totals = items.reduce(
    (acc, row) => {
      const sent = row.statsJson?.sent ?? 0;
      const failed = row.statsJson?.failed ?? 0;
      return { sent: acc.sent + sent, failed: acc.failed + failed };
    },
    { sent: 0, failed: 0 }
  );

  return (
    <div className="animate-fade-in">
      <div className="page-header flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">Broadcasts</h1>
          <p className="page-subtitle">WhatsApp campaigns and delivery stats.</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setOpenCreate(true)}>
          Create broadcast
        </button>
      </div>

      <div className="mb-4 max-w-xs">
        <Select
          value={status}
          onChange={setStatus}
          label="Status filter"
          options={[
            { value: "", label: "All" },
            { value: "draft", label: "Draft" },
            { value: "scheduled", label: "Scheduled" },
            { value: "sending", label: "Sending" },
            { value: "sent", label: "Sent" },
            { value: "failed", label: "Failed" }
          ]}
        />
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="stat-card">
          <p className="text-xs text-dark-500">Total sent</p>
          <p className="text-2xl font-bold text-white">{totals.sent}</p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-dark-500">Failed</p>
          <p className="text-2xl font-bold text-red-300">{totals.failed}</p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-dark-500">Campaigns</p>
          <p className="text-2xl font-bold text-white">{query.data?.total ?? 0}</p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-dark-500">This page</p>
          <p className="text-2xl font-bold text-brand-400">{items.length}</p>
        </div>
      </div>

      <div className="table-wrapper">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="table-header">
              <th>Name</th>
              <th>Status</th>
              <th>Sent</th>
              <th>Failed</th>
              <th>Delivery rate</th>
              <th>Scheduled</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((row) => {
              const sent = row.statsJson?.sent ?? 0;
              const failed = row.statsJson?.failed ?? 0;
              const delivered = row.statsJson?.delivered ?? sent;
              const rate = sent > 0 ? Math.round((delivered / sent) * 100) : 0;
              return (
                <tr key={row.id} className="table-row">
                  <td className="font-medium text-white">{row.name}</td>
                  <td>
                    <span className={`${statusBadge(row.status)} capitalize`}>{row.status}</span>
                  </td>
                  <td>{sent}</td>
                  <td>{failed}</td>
                  <td>{rate}%</td>
                  <td className="text-dark-500">
                    {row.scheduledAt ? new Date(row.scheduledAt).toLocaleString() : "—"}
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="btn-secondary px-2 py-1 text-xs"
                        onClick={() => void api.post(`/crm/broadcasts/${row.id}/send`).then(() => query.refetch())}
                      >
                        Send now
                      </button>
                      <button
                        type="button"
                        className="btn-ghost px-2 py-1 text-xs"
                        onClick={() =>
                          void api
                            .post(`/crm/broadcasts/${row.id}/schedule`, {
                              scheduledAt: new Date(Date.now() + 10 * 60 * 1000).toISOString()
                            })
                            .then(() => query.refetch())
                        }
                      >
                        +10m
                      </button>
                      <button
                        type="button"
                        className="btn-danger px-2 py-1 text-xs"
                        onClick={() => setCancelTarget(row)}
                      >
                        Cancel
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-end gap-2">
        <button
          type="button"
          className="btn-secondary text-xs"
          disabled={page <= 1}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
        >
          Prev
        </button>
        <span className="text-xs text-dark-500">
          {page} / {totalPages}
        </span>
        <button
          type="button"
          className="btn-secondary text-xs"
          disabled={page >= totalPages}
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
        >
          Next
        </button>
      </div>

      {openCreate ? (
        <CreateBroadcastModal
          onClose={() => setOpenCreate(false)}
          onSaved={() => {
            setOpenCreate(false);
            void query.refetch();
          }}
        />
      ) : null}

      <DeleteConfirmModal
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => {
          if (!cancelTarget) return;
          void api.post(`/crm/broadcasts/${cancelTarget.id}/cancel`).then(() => {
            toast.success("Broadcast cancelled");
            setCancelTarget(null);
            void query.refetch();
          }).catch(() => toast.error("Failed to cancel broadcast"));
        }}
        title="Broadcast"
        description="This scheduled or active broadcast will be cancelled."
        itemName={cancelTarget?.name ?? ""}
      />
    </div>
  );
}
