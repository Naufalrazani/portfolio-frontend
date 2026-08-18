import { Navigate, Outlet } from "react-router";
import { useAuth } from "./useAuth";

export default function GuestRoute() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  return <Outlet />;
}
