import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAppState } from '../context/AppState';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: string[];
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { currentRole } = useAppState();
  const token = localStorage.getItem('ab_token');

  // Verify auth
  if (!token) {
    const hostname = window.location.hostname;
    // Check if we are on a teacher subdomain
    const isTenant = hostname !== 'localhost' && hostname !== '127.0.0.1' && !hostname.startsWith('admin.') && !hostname.startsWith('affiliates.');
    if (isTenant) {
      return <Navigate to="/student/login" replace />;
    }
    return <Navigate to="/login" replace />;
  }

  // Verify role permission
  if (!allowedRoles.includes(currentRole)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
