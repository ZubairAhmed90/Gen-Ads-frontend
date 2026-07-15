import { Navigate, Outlet } from "react-router-dom";
import { getAdminToken } from "../hooks/admin/useAdminAuth";

export function AdminProtectedRoute() {
  const token = getAdminToken();
  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }
  return <Outlet />;
}
