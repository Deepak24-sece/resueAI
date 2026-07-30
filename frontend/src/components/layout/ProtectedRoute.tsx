// src/components/layout/ProtectedRoute.tsx
import React from "react";
import { Navigate } from "react-router-dom";

// Placeholder auth check – always true for now
const isAuthenticated = true;

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  if (!isAuthenticated) {
    // Redirect to home or login (not implemented yet)
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
};

export default ProtectedRoute;
