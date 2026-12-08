import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";

export default function ProtectedRoute({ user, allowedRoles, redirectTo = "/login", children }) {
  const location = useLocation();
  const hasToken = Boolean(
    localStorage.getItem("sahulat-token") || localStorage.getItem("sahulat_token")
  );

  if (!user && !hasToken) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  if (user && Array.isArray(allowedRoles) && allowedRoles.length > 0) {
    const role = String(user.role || "").toLowerCase();
    const permitted = allowedRoles.map((r) => String(r).toLowerCase());
    if (!permitted.includes(role)) {
      return <Navigate to="/" replace />;
    }
  }

  return children || <Outlet />;
}