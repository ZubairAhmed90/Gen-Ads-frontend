import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../../lib/axios";
import { getAdminToken } from "./useAdminAuth";

function adminHeaders() {
  const token = getAdminToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function useTenants(params?: { search?: string; status?: string; plan?: string; module?: string }) {
  const qc = useQueryClient();
  const tenants = useQuery({
    queryKey: ["admin", "tenants", params],
    queryFn: async () => {
      const { data } = await api.get("/admin/tenants", {
        headers: adminHeaders(),
        params
      });
      return data as { items: Array<any>; total: number; page: number; limit: number };
    }
  });

  const tenantDetail = (id: string) =>
    useQuery({
      queryKey: ["admin", "tenant", id],
      queryFn: async () => {
        const { data } = await api.get(`/admin/tenants/${id}`, { headers: adminHeaders() });
        return data;
      }
    });

  const suspend = useMutation({
    mutationFn: async (payload: { id: string; reason: string }) => {
      const { data } = await api.patch(`/admin/tenants/${payload.id}/suspend`, { reason: payload.reason }, { headers: adminHeaders() });
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "tenants"] })
  });

  const reactivate = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.patch(`/admin/tenants/${id}/reactivate`, {}, { headers: adminHeaders() });
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "tenants"] })
  });

  const overrideModule = useMutation({
    mutationFn: async (payload: { id: string; module: string; isActive: boolean; notes?: string }) => {
      const { data } = await api.patch(
        `/admin/tenants/${payload.id}/modules/${payload.module}`,
        { isActive: payload.isActive, notes: payload.notes },
        { headers: adminHeaders() }
      );
      return data;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["admin", "tenants"] });
      qc.invalidateQueries({ queryKey: ["admin", "tenant", vars.id] });
    }
  });

  const grantCredits = useMutation({
    mutationFn: async (payload: { id: string; amount: number; reason: string }) => {
      const { data } = await api.post(`/admin/tenants/${payload.id}/credits/grant`, payload, { headers: adminHeaders() });
      return data;
    },
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ["admin", "tenant", vars.id] })
  });

  return { tenants, tenantDetail, suspend, reactivate, overrideModule, grantCredits };
}
