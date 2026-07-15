import { useMutation } from "@tanstack/react-query";
import api from "../../lib/axios";

const ADMIN_TOKEN_KEY = "genads_studio_admin_token";

export function getAdminToken() {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function clearAdminToken() {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
}

export function useAdminAuth() {
  const login = useMutation({
    mutationFn: async (payload: { email: string; password: string }) => {
      const { data } = await api.post<{ token: string }>("/admin/auth/login", payload, { skipAuth: true });
      return data;
    },
    onSuccess: (data) => {
      localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
    }
  });

  const verifyTotp = useMutation({
    mutationFn: async (payload: { token: string }) => {
      const token = getAdminToken();
      const { data } = await api.post("/admin/auth/verify-totp", payload, {
        skipAuth: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined
      });
      return data;
    }
  });

  return { login, verifyTotp };
}
