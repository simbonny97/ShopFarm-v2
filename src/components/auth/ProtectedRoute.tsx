import { Navigate, useLocation } from "react-router";
import type { ReactNode } from "react";
import type { UserRole } from "@/types";
import { useAuth } from "@/context/AuthContext";

interface ProtectedRouteProps {
  role?: UserRole;
  children: ReactNode;
}

export function ProtectedRoute({ role, children }: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <span
          role="status"
          aria-label="Loading"
          className="size-8 animate-spin rounded-full border-4 border-brand-100 border-t-brand-700"
        />
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (role && user.role !== role) {
    return (
      <Navigate
        to={user.role === "seller" ? "/seller" : "/"}
        replace
      />
    );
  }

  return <>{children}</>;
}
