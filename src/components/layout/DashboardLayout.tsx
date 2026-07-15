import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { NotificationsProvider, useNotifications } from "../../context/NotificationsContext";
import { useAuth } from "../../hooks/useAuth";
import { CreditBalanceWidget } from "../shared/CreditBalanceWidget";

const STORAGE_KEY = "genads-studio-sidebar-collapsed";

type NavItem = { label: string; to: string; icon: string };

type NavGroup = { title: string; items: NavItem[] };

const NAV_GROUPS: NavGroup[] = [
  {
    title: "Main",
    items: [{ label: "Dashboard", to: "/dashboard", icon: "🏠" }]
  },
  {
    title: "CRM",
    items: [
      { label: "Inbox", to: "/crm", icon: "💬" },
      { label: "Contacts", to: "/crm/contacts", icon: "👥" },
      { label: "Broadcasts", to: "/crm/broadcasts", icon: "📢" },
      { label: "Chatbot", to: "/crm/chatbot", icon: "🤖" }
    ]
  },
  {
    title: "Post AI",
    items: [
      { label: "Calendar", to: "/post-ai/calendar", icon: "📅" },
      { label: "Create Post", to: "/post-ai/create", icon: "✏️" },
      { label: "Ads Studio", to: "/post-ai/ads", icon: "📣" },
      { label: "Analytics", to: "/post-ai/analytics", icon: "📊" },
      { label: "Accounts", to: "/post-ai/accounts", icon: "🔗" }
    ]
  },
  {
    title: "Account",
    items: [
      { label: "Billing", to: "/billing/plan", icon: "💳" },
      { label: "Developer API", to: "/developer/keys", icon: "🔑" },
      { label: "Settings", to: "/settings", icon: "⚙️" }
    ]
  }
];

function pathTitle(pathname: string): string {
  const map: Record<string, string> = {
    "/dashboard": "Dashboard",
    "/crm": "CRM Inbox",
    "/crm/contacts": "Contacts",
    "/crm/broadcasts": "Broadcasts",
    "/crm/chatbot": "Chatbot",
    "/post-ai/calendar": "Content Calendar",
    "/post-ai/create": "Create Post",
    "/post-ai/ads": "Ads Studio",
    "/post-ai/analytics": "Analytics",
    "/post-ai/accounts": "Social Accounts",
    "/billing/plan": "Billing & Plan",
    "/billing/credits": "Credits",
    "/billing/invoices": "Invoices",
    "/billing/payment-methods": "Payment Methods",
    "/developer/keys": "API Keys",
    "/developer/webhooks": "Webhooks",
    "/developer/usage": "API Usage",
    "/developer/docs": "Documentation",
    "/settings": "Settings",
    "/notifications": "Notifications"
  };
  if (map[pathname]) return map[pathname];
  for (const [k, v] of Object.entries(map)) {
    if (pathname.startsWith(k + "/")) return v;
  }
  return "GenAds Studio";
}

function isActivePath(pathname: string, to: string): boolean {
  if (to === "/dashboard") return pathname === "/dashboard";
  if (to === "/crm") return pathname === "/crm";
  return pathname === to || pathname.startsWith(`${to}/`);
}

function DashboardLayoutInner() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAllRead, markRead } = useNotifications();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const notificationsPanelRef = useRef<HTMLDivElement>(null);
  const notificationsTriggerRef = useRef<HTMLDivElement>(null);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, collapsed ? "1" : "0");
    } catch {
      /* ignore */
    }
  }, [collapsed]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === "Escape") {
        setSearchOpen(false);
        setNotificationsOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    setNotificationsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!notificationsOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      const node = event.target as Node;
      if (notificationsPanelRef.current?.contains(node)) return;
      if (notificationsTriggerRef.current?.contains(node)) return;
      setNotificationsOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [notificationsOpen]);

  const initials = useMemo(() => {
    const n = user?.name ?? "User";
    return n
      .split(" ")
      .map((s) => s[0]?.toUpperCase())
      .slice(0, 2)
      .join("");
  }, [user?.name]);

  const pageTitle = pathTitle(location.pathname);
  const sidebarW = collapsed ? "w-16" : "w-64";
  const mainPl = collapsed ? "md:pl-16" : "md:pl-64";
  const allNavItems = useMemo(() => NAV_GROUPS.flatMap((group) => group.items), []);
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allNavItems.slice(0, 8);
    return allNavItems
      .filter((item) => item.label.toLowerCase().includes(q) || item.to.toLowerCase().includes(q))
      .slice(0, 12);
  }, [allNavItems, searchQuery]);
  return (
    <div className="flex min-h-screen bg-dark-950 text-slate-100">
      <button
        className="fixed left-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-xl border border-dark-600 bg-dark-900/95 text-sm shadow-lg md:hidden"
        onClick={() => setMobileOpen((v) => !v)}
        type="button"
        aria-label="Toggle menu"
      >
        ☰
      </button>

      {/* Mobile overlay */}
      {mobileOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-dark-950/80 md:hidden"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-40 border-r border-dark-700/50 bg-dark-900 transition-all duration-300 md:translate-x-0 ${sidebarW} p-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="flex h-full flex-col overflow-hidden pt-14 md:pt-0">
          <div className={`border-b border-dark-700/50 px-3 py-4 ${collapsed ? "px-2" : ""}`}>
            {collapsed ? (
              <div className="flex justify-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-brand text-lg font-bold text-white shadow-md">
                  G
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-brand text-lg font-bold text-white shadow-md">
                  G
                </div>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-white">GenAds Studio</p>
                  <p className="truncate text-xs text-dark-500">Ads &amp; social</p>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="absolute right-0 top-20 z-50 hidden h-8 w-8 translate-x-1/2 items-center justify-center rounded-full border border-dark-600 bg-dark-800 text-xs text-slate-300 shadow-md transition hover:border-brand-500 hover:text-white md:flex"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? "→" : "←"}
          </button>

          <nav className="flex-1 overflow-y-auto px-2 py-3">
            {NAV_GROUPS.map((group) => (
              <div key={group.title}>
                {!collapsed ? (
                  <p className="mt-4 px-3 text-xs font-semibold uppercase tracking-widest text-dark-600 first:mt-0">
                    {group.title}
                  </p>
                ) : group.title === "Main" ? null : (
                  <div className="my-2 border-t border-dark-700/40" />
                )}
                <ul className="mt-1 space-y-0.5">
                  {group.items.map((item) => {
                    const active = isActivePath(location.pathname, item.to);
                    return (
                      <li key={item.to}>
                        <Link
                          to={item.to}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all ${
                            collapsed ? "justify-center px-2" : ""
                          } ${
                            active
                              ? "border-l-2 border-brand-500 bg-brand-600/15 font-medium text-brand-400"
                              : "border-l-2 border-transparent text-dark-500 hover:bg-dark-700/50 hover:text-slate-200"
                          }`}
                          title={collapsed ? item.label : undefined}
                        >
                          <span className={`text-lg leading-none ${active ? "grayscale-0" : "opacity-80"}`}>
                            {item.icon}
                          </span>
                          {!collapsed ? <span>{item.label}</span> : null}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>

          <div className={`mt-auto border-t border-dark-700/50 p-3 ${collapsed ? "px-2" : ""}`}>
            <div className={`flex items-center gap-3 ${collapsed ? "flex-col" : ""}`}>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-xs font-bold text-white">
                {initials}
              </div>
              {!collapsed ? (
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-white">{user?.name ?? "User"}</p>
                  <p className="truncate text-xs text-dark-500">{user?.email ?? ""}</p>
                </div>
              ) : null}
            </div>
            <button
              type="button"
              className={`btn-secondary mt-3 w-full py-2 text-xs ${collapsed ? "px-1" : ""}`}
              onClick={() => void logout()}
            >
              {collapsed ? "⎋" : "Logout"}
            </button>
          </div>
        </div>
      </aside>

      <div className={`relative flex min-h-screen flex-1 flex-col transition-all duration-300 ${mainPl}`}>
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-dark-700/50 bg-dark-900/80 px-4 backdrop-blur-md md:px-6">
          <div className="min-w-0 pl-12 md:pl-0">
            <h1 className="truncate text-lg font-semibold text-white">{pageTitle}</h1>
          </div>
          <div className="flex items-center gap-2 md:gap-3">
            <button
              type="button"
              className="btn-ghost hidden h-10 w-10 items-center justify-center p-0 md:inline-flex"
              aria-label="Search"
              title="Quick search (Ctrl/Cmd + K)"
              onClick={() => setSearchOpen(true)}
            >
              🔍
            </button>
            <div ref={notificationsTriggerRef} className="relative">
              <button
                type="button"
                className="btn-ghost flex h-10 w-10 items-center justify-center p-0"
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
                aria-haspopup="dialog"
                onClick={() => setNotificationsOpen((v) => !v)}
              >
                🔔
              </button>
              {unreadCount > 0 ? (
                <span className="pointer-events-none absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-semibold text-white">
                  {unreadCount}
                </span>
              ) : null}

              {notificationsOpen ? (
                <div
                  ref={notificationsPanelRef}
                  className="absolute right-0 top-full z-50 mt-2 w-[min(22rem,calc(100vw-1.5rem))] max-h-[min(24rem,calc(100vh-5rem))] rounded-2xl border border-dark-700 bg-dark-900 p-3 shadow-2xl ring-1 ring-black/20"
                  role="dialog"
                  aria-label="Notifications"
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-100">Notifications</p>
                    <button
                      type="button"
                      className="btn-ghost shrink-0 px-2 py-1 text-xs"
                      onClick={() => markAllRead()}
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-64 space-y-2 overflow-y-auto overscroll-contain">
                    {notifications.slice(0, 5).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className={`w-full rounded-xl border p-3 text-left transition hover:opacity-95 ${
                          item.read ? "border-dark-700 bg-dark-800/60" : "border-brand-500/30 bg-brand-500/10"
                        }`}
                        onClick={() => markRead(item.id)}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium text-slate-100">{item.title}</p>
                          <span className="shrink-0 text-[10px] text-dark-500">{item.time}</span>
                        </div>
                        <p className="mt-1 text-xs text-dark-500">{item.detail}</p>
                      </button>
                    ))}
                  </div>
                  <div className="mt-3 border-t border-dark-700/80 pt-3">
                    <Link
                      to="/notifications"
                      className="btn-secondary flex w-full justify-center py-2 text-sm"
                      onClick={() => setNotificationsOpen(false)}
                    >
                      View all notifications
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>
            <CreditBalanceWidget />
            <div className="ml-1 hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-xs font-bold text-white md:flex">
              {initials}
            </div>
          </div>
        </header>

        <main className="flex min-h-0 flex-1 flex-col overflow-hidden bg-dark-950">
          <div className="min-h-0 flex-1 overflow-auto p-6">
            <Outlet />
          </div>
        </main>
      </div>

      {searchOpen ? (
        <div className="fixed inset-0 z-[60] flex items-start justify-center bg-dark-950/70 p-4 pt-24 backdrop-blur-sm">
          <div className="card w-full max-w-2xl p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search pages... (e.g. contacts, billing, webhooks)"
                className="input"
              />
              <button type="button" className="btn-secondary" onClick={() => setSearchOpen(false)}>
                Close
              </button>
            </div>
            <div className="max-h-80 space-y-2 overflow-auto">
              {searchResults.map((item) => (
                <button
                  key={item.to}
                  type="button"
                  className="flex w-full items-center justify-between rounded-xl border border-dark-700 bg-dark-800/60 px-3 py-2 text-left transition hover:border-brand-500/40 hover:bg-dark-700"
                  onClick={() => {
                    navigate(item.to);
                    setSearchOpen(false);
                    setSearchQuery("");
                  }}
                >
                  <span className="flex items-center gap-2 text-slate-100">
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </span>
                  <span className="text-xs text-dark-500">{item.to}</span>
                </button>
              ))}
              {searchResults.length === 0 ? (
                <p className="px-2 py-3 text-sm text-dark-500">No matching pages found.</p>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function DashboardLayout() {
  return (
    <NotificationsProvider>
      <DashboardLayoutInner />
    </NotificationsProvider>
  );
}
