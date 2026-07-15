import { useEffect, useMemo } from "react";
import { io, type Socket } from "socket.io-client";
import { getAccessToken } from "../../lib/axios";

const SOCKET_URL = import.meta.env.VITE_API_URL ?? import.meta.env.VITE_BACKEND_URL ?? "http://localhost:3000";

export function useSocket(enabled = true): Socket | null {
  const socket = useMemo(() => {
    if (!enabled) return null;
    const token = getAccessToken();
    return io(`${SOCKET_URL}/crm`, {
      autoConnect: true,
      transports: ["websocket"],
      auth: { token },
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 500
    });
  }, [enabled]);

  useEffect(() => {
    if (!socket) return;
    return () => {
      socket.disconnect();
    };
  }, [socket]);

  return socket;
}
