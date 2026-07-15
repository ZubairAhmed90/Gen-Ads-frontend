import { useState } from "react";
import toast from "react-hot-toast";
import { useWebhooks } from "../../hooks/developer/useWebhooks";
import { DeleteConfirmModal } from "../../components/shared/DeleteConfirmModal";

const EVENTS = [
  "message.received",
  "message.sent",
  "contact.created",
  "contact.updated",
  "conversation.assigned",
  "conversation.resolved",
  "broadcast.completed"
] as const;

export function WebhooksPage() {
  const { webhooks, create, remove, test } = useWebhooks();
  const [url, setUrl] = useState("");
  const [events, setEvents] = useState<string[]>(["message.received"]);
  const rows = webhooks.data ?? [];
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; url: string } | null>(null);

  const eventBadge = (event: string) => {
    if (event.includes("message")) return "badge-blue";
    if (event.includes("contact")) return "badge-green";
    if (event.includes("conversation")) return "badge-purple";
    return "badge-amber";
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="card p-6">
        <h3 className="text-lg font-bold text-white">Register webhook</h3>
        <input
          className="input mt-4"
          placeholder="https://example.com/webhooks/genads-studio"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <div className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-2">
          {EVENTS.map((event) => (
            <label key={event} className="flex items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={events.includes(event)}
                onChange={() =>
                  setEvents((prev) => (prev.includes(event) ? prev.filter((e) => e !== event) : [...prev, event]))
                }
                className="rounded border-dark-600 bg-dark-800 text-brand-500"
              />
              {event}
            </label>
          ))}
        </div>
        <button type="button" className="btn-primary mt-4" onClick={() => void create.mutateAsync({ url, events })}>
          Add webhook
        </button>
      </div>

      <div className="table-wrapper">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="table-header">
              <th>URL</th>
              <th>Events</th>
              <th>Status</th>
              <th>Last triggered</th>
              <th>Failures</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((hook) => (
              <tr key={hook.id} className="table-row">
                <td className="max-w-xs truncate font-mono text-accent-400" title={hook.url}>{hook.url}</td>
                <td>
                  <div className="flex flex-wrap gap-1">
                    {(hook.events ?? []).map((event) => (
                      <span key={`${hook.id}-${event}`} className={eventBadge(event)}>
                        {event}
                      </span>
                    ))}
                  </div>
                </td>
                <td>
                  <span className={hook.isActive ? "badge-green" : "badge-red"}>{hook.isActive ? "Active" : "Disabled"}</span>
                </td>
                <td className="text-dark-500">
                  {hook.lastTriggeredAt ? new Date(hook.lastTriggeredAt).toLocaleString() : "Never"}
                </td>
                <td className={hook.failureCount > 0 ? "text-red-400" : "text-emerald-400"}>{hook.failureCount}</td>
                <td>
                  <button type="button" className="btn-secondary mr-2 rounded-lg px-3 py-1.5 text-sm" onClick={async () => {
                    await test.mutateAsync(hook.id);
                    toast.success("Test event sent");
                  }}>
                    Test
                  </button>
                  <button type="button" className="btn-danger rounded-lg px-3 py-1.5 text-sm" onClick={() => setDeleteTarget({ id: hook.id, url: hook.url })}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!webhooks.isLoading && rows.length === 0 ? (
        <div className="card py-14 text-center">
          <p className="text-4xl">🪝</p>
          <p className="mt-3 text-lg font-semibold text-white">No webhooks configured</p>
          <p className="mt-1 text-sm text-dark-500">Add a webhook endpoint to receive real-time events.</p>
          <button type="button" className="btn-primary mt-4" onClick={() => void create.mutateAsync({ url: "https://example.com/webhook", events: ["message.received"] })}>
            Create Webhook
          </button>
        </div>
      ) : null}

      <DeleteConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          void remove.mutateAsync(deleteTarget.id).then(() => {
            toast.success("Webhook deleted");
            setDeleteTarget(null);
          });
        }}
        title="Webhook"
        description="This endpoint will stop receiving all events immediately."
        itemName={deleteTarget?.url ?? ""}
        isLoading={remove.isPending}
      />
    </div>
  );
}
