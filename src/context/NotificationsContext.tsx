import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

export type NotificationItem = {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
};

const INITIAL: NotificationItem[] = [
  {
    id: "n1",
    title: "New message in CRM Inbox",
    detail: "Ali Traders sent a new inquiry.",
    time: "2m ago",
    read: false
  },
  {
    id: "n2",
    title: "Post scheduled successfully",
    detail: "Instagram post is queued for tomorrow 10:00 AM.",
    time: "1h ago",
    read: false
  },
  {
    id: "n3",
    title: "Credits low warning",
    detail: "Your balance is below recommended threshold.",
    time: "3h ago",
    read: true
  }
];

type NotificationsContextValue = {
  notifications: NotificationItem[];
  unreadCount: number;
  markAllRead: () => void;
  markRead: (id: string) => void;
};

const NotificationsContext = createContext<NotificationsContextValue | null>(null);

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  }, []);

  const markRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
  }, []);

  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const value = useMemo(
    () => ({ notifications, unreadCount, markAllRead, markRead }),
    [notifications, unreadCount, markAllRead, markRead]
  );

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) {
    throw new Error("useNotifications must be used within NotificationsProvider");
  }
  return ctx;
}
