import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../lib/axios";
import type { CrmContact, PaginatedResult, PipelineStage } from "../../types/crm";
import { Select } from "../../components/ui/Select";
import { ImportCSVModal } from "../../components/crm/ImportCSVModal";
import { DeleteConfirmModal } from "../../components/shared/DeleteConfirmModal";

const stages: PipelineStage[] = ["new", "contacted", "qualified", "proposal", "won", "lost"];

function stageBadgeClass(stage: PipelineStage): string {
  switch (stage) {
    case "new":
      return "badge-blue";
    case "contacted":
      return "badge-purple";
    case "qualified":
    case "proposal":
      return "badge-amber";
    case "won":
      return "badge-green";
    case "lost":
      return "badge-red";
    default:
      return "badge-blue";
  }
}

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return "just now";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 48) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  return `${day}d ago`;
}

function initials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function ContactsPage() {
  const [search, setSearch] = useState("");
  const [stage, setStage] = useState<string>("");
  const [page, setPage] = useState(1);
  const [showAdd, setShowAdd] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CrmContact | null>(null);

  const query = useQuery({
    queryKey: ["crm", "contacts", search, stage, page],
    queryFn: async () => {
      const { data } = await api.get<PaginatedResult<CrmContact>>("/crm/contacts", {
        params: { search, stage: stage || undefined, page, limit: 20 }
      });
      return data;
    }
  });

  const items = useMemo(() => query.data?.items ?? [], [query.data?.items]);
  const totalPages = useMemo(() => {
    if (!query.data) return 1;
    return Math.max(1, Math.ceil(query.data.total / query.data.limit));
  }, [query.data]);

  return (
    <div className="animate-fade-in">
      <div className="page-header flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">Contacts</h1>
          <p className="page-subtitle">Manage leads and customer relationships.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-secondary" onClick={() => setShowImport(true)}>
            Import CSV
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              const csv = `name,phone,email,tags,notes\nJohn Doe,+923001234567,john@example.com,"customer,vip","Regular customer"`;
              const blob = new Blob([csv], { type: "text/csv" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = "contacts-template.csv";
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            Download Template
          </button>
          <button type="button" className="btn-primary" onClick={() => setShowAdd(true)}>
            Add contact
          </button>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-[1fr_220px]">
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-dark-500">🔍</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search contacts..."
            className="input pl-10"
          />
        </div>
        <Select
          value={stage}
          onChange={setStage}
          placeholder="All stages"
          options={[
            { value: "", label: "All stages" },
            { value: "new", label: "New", color: "#3b82f6" },
            { value: "contacted", label: "Contacted", color: "#a855f7" },
            { value: "qualified", label: "Qualified", color: "#f59e0b" },
            { value: "proposal", label: "Proposal", color: "#fb923c" },
            { value: "won", label: "Won", color: "#10b981" },
            { value: "lost", label: "Lost", color: "#ef4444" }
          ]}
        />
      </div>

      <div className="table-wrapper">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="table-header">
              <th>Name</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Tags</th>
              <th>Stage</th>
              <th>Last activity</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {query.isLoading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <tr key={i} className="table-row">
                  <td colSpan={7}>
                    <div className="h-6 animate-pulse rounded-lg bg-dark-800" />
                  </td>
                </tr>
              ))
            ) : items.length === 0 ? (
              <tr className="table-row">
                <td colSpan={7} className="py-16 text-center">
                  <p className="text-4xl">👥</p>
                  <p className="mt-2 text-dark-500">No contacts found</p>
                  <button type="button" className="btn-primary mt-4" onClick={() => setShowAdd(true)}>
                    Add contact
                  </button>
                </td>
              </tr>
            ) : (
              items.map((c) => (
                <tr key={c.id} className="table-row">
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-xs font-bold text-white">
                        {initials(c.name)}
                      </div>
                      <div>
                        <p className="font-semibold text-white">{c.name}</p>
                        <p className="text-xs text-dark-500">{c.email ?? "—"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="text-slate-300">{c.phone}</td>
                  <td className="text-dark-500">{c.email ?? "—"}</td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      {c.tags.length === 0 ? (
                        <span className="text-dark-500">—</span>
                      ) : (
                        c.tags.map((tag, i) => (
                          <span
                            key={`${c.id}-${tag}-${i}`}
                            className={i % 3 === 0 ? "badge-blue" : i % 3 === 1 ? "badge-purple" : "badge-amber"}
                          >
                            {tag}
                          </span>
                        ))
                      )}
                    </div>
                  </td>
                  <td>
                    <span className={stageBadgeClass(c.pipelineStage)}>{c.pipelineStage}</span>
                  </td>
                  <td className="text-dark-500">{relativeTime(c.updatedAt)}</td>
                  <td>
                    <button type="button" className="btn-danger px-3 py-1.5 text-xs" onClick={() => setDeleteTarget(c)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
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

      {showAdd ? (
        <AddContactModal
          onClose={() => setShowAdd(false)}
          onSaved={() => {
            setShowAdd(false);
            void query.refetch();
            toast.success("Contact saved");
          }}
        />
      ) : null}

      <ImportCSVModal
        isOpen={showImport}
        onClose={() => setShowImport(false)}
        onImported={() => {
          setShowImport(false);
          void query.refetch();
        }}
      />

      <DeleteConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          void api.delete(`/crm/contacts/${deleteTarget.id}`).then(() => {
            toast.success("Contact deleted");
            setDeleteTarget(null);
            void query.refetch();
          }).catch(() => toast.error("Failed to delete contact"));
        }}
        title="Contact"
        description="This contact and related references will be removed."
        itemName={deleteTarget?.name ?? ""}
      />
    </div>
  );
}

function AddContactModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-950/80 p-4 backdrop-blur-sm">
      <div className="card w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-white">Add contact</h2>
        <div className="mt-4 space-y-3">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" className="input" />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" className="input" />
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email (optional)"
            className="input"
          />
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn-primary"
            disabled={saving || !name || !phone}
            onClick={async () => {
              setSaving(true);
              try {
                await api.post("/crm/contacts", { name, phone, email: email || undefined });
                onSaved();
              } catch {
                toast.error("Could not save contact");
              } finally {
                setSaving(false);
              }
            }}
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
