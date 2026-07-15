import { Link } from "react-router-dom";
import { useNotifications } from "../context/NotificationsContext";

export function NotificationsPage() {
  const { notifications, markAllRead, markRead } = useNotifications();
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white">Notifications</h2>
          <p className="mt-1 text-sm text-dark-500">
            Updates from CRM, Post AI, and billing. Click an item to mark it as read.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {unread > 0 ? (
            <button type="button" className="btn-secondary text-sm" onClick={markAllRead}>
              Mark all read
            </button>
          ) : null}
          <Link to="/dashboard" className="btn-ghost text-sm">
            ← Back to dashboard
          </Link>
        </div>
      </div>

      <div className="card divide-y divide-dark-700/80 p-0">
        {notifications.length === 0 ? (
          <p className="p-8 text-center text-sm text-dark-500">No notifications yet.</p>
        ) : (
          notifications.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`flex w-full gap-4 p-4 text-left transition hover:bg-dark-800/50 ${
                item.read ? "bg-transparent" : "bg-brand-500/5"
              }`}
              onClick={() => markRead(item.id)}
            >
              <div
                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                  item.read ? "bg-dark-600" : "bg-brand-500"
                }`}
                aria-hidden
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className={`text-sm font-medium ${item.read ? "text-dark-500" : "text-slate-100"}`}>
                    {item.title}
                  </p>
                  <span className="shrink-0 text-[11px] text-dark-600">{item.time}</span>
                </div>
                <p className="mt-1 text-sm text-dark-500">{item.detail}</p>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
