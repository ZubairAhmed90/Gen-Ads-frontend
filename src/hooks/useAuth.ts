import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api, { clearAccessToken, setAccessToken } from "../lib/axios";
import { useAuthStore, type AuthUser } from "../store/authStore";

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  businessName: string;
}

interface AuthResponse {
  accessToken: string;
  refreshToken?: string;
  user: AuthUser;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const PUBLIC_PATHS = new Set(["/login", "/register", "/forgot-password", "/reset-password"]);

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isLoading, setUser, setLoading } = useAuthStore();
  const [error, setError] = useState<string | null>(null);
  const bootstrappedRef = useRef(false);

  const loadCurrentUser = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get<{ user: AuthUser }>("/auth/me");
      setUser(data.user);
    } catch {
      clearAccessToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [setLoading, setUser]);

  useEffect(() => {
    if (PUBLIC_PATHS.has(location.pathname)) {
      setLoading(false);
      return;
    }
    if (bootstrappedRef.current) return;
    bootstrappedRef.current = true;
    void loadCurrentUser();
  }, [loadCurrentUser, location.pathname, setLoading]);

  const login = useCallback(
    async (email: string, password: string) => {
      setError(null);
      try {
        const { data } = await api.post<AuthResponse>(
          "/auth/login",
          { email, password },
          { skipAuth: true }
        );
        setAccessToken(data.accessToken);
        setUser(data.user);
        navigate("/dashboard", { replace: true });
      } catch (err: unknown) {
        const message =
          err && typeof err === "object" && "response" in err
            ? String((err as { response?: { data?: { message?: string } } }).response?.data?.message ?? "")
            : "";
        setError(message || "Sign in failed. Check your email and password.");
        throw err;
      }
    },
    [navigate, setUser]
  );

  const logout = useCallback(async () => {
    setError(null);
    try {
      await api.post("/auth/logout", {});
    } catch {
      /* still clear client state */
    } finally {
      clearAccessToken();
      setUser(null);
      navigate("/login", { replace: true });
    }
  }, [navigate, setUser]);

  const register = useCallback(
    async (payload: RegisterPayload) => {
      setError(null);
      try {
        const { data } = await api.post<AuthResponse>(
          "/auth/register",
          payload,
          { skipAuth: true }
        );
        setAccessToken(data.accessToken);
        setUser(data.user);
        navigate("/dashboard", { replace: true });
      } catch (err: unknown) {
        const message =
          err && typeof err === "object" && "response" in err
            ? String((err as { response?: { data?: { message?: string | string[] } } }).response?.data?.message ?? "")
            : "";
        const flat = Array.isArray(message) ? message.join(", ") : message;
        setError(flat || "Registration failed. Try a different business name or email.");
        throw err;
      }
    },
    [navigate, setUser]
  );

  const clearError = useCallback(() => setError(null), []);

  const value = useMemo(
    () => ({ user, isLoading, error, login, logout, register, clearError }),
    [clearError, error, isLoading, login, logout, register, user]
  );

  return createElement(AuthContext.Provider, { value }, children);
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
