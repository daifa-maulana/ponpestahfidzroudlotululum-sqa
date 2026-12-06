import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface ProtectedRouteProps {
  allowedRoles?: ('superadmin' | 'admin' | 'pengurus' | 'pengajar' | 'wali')[];
}

const roleHome: Record<'superadmin' | 'admin' | 'pengurus' | 'pengajar' | 'wali', string> = {
  superadmin: '/admin',
  admin: '/admin',
  pengurus: '/pengurus',
  pengajar: '/pengajar',
  wali: '/wali',
};

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { user, role, loading, isSuperAdmin } = useAuth();
  const location = useLocation();

  const waitingForRole = Boolean(user && allowedRoles && !role);

  if (loading || waitingForRole) {
    return (
      <div className="flex bg-slate-50 items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  const isAllowed = !allowedRoles || (
    allowedRoles.includes('superadmin')
      ? isSuperAdmin
      : (role && (allowedRoles.includes(role) || (isSuperAdmin && allowedRoles.includes('admin'))))
  );

  if (!isAllowed && role) {
    return <Navigate to={roleHome[role] || '/admin'} replace />;
  }

  if (allowedRoles && !role) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
