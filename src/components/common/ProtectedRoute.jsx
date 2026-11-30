import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../ui/LoadingSpinner';

export const ProtectedRoute = ({
  children,
  requiredRole,
  guestOnly = false,
}) => {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner fullScreen message="Verifying CodeArena session..." />;
  }

  // Guest-only routes (e.g. /login, /register when already logged in)
  if (guestOnly && isAuthenticated) {
    if (user?.role === 'organizer') {
      return <Navigate to="/organizer/dashboard" replace />;
    }
    return <Navigate to="/student/dashboard" replace />;
  }

  // Protected routes: user must be logged in
  if (!guestOnly && !isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Role-specific check
  if (requiredRole && user?.role !== requiredRole) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-slate-900 border border-slate-800 rounded-2xl text-center">
        <h2 className="text-xl font-bold text-rose-400 mb-2">Access Denied</h2>
        <p className="text-sm text-slate-400 mb-6">
          This portal requires the <strong>{requiredRole}</strong> role. Your current role is <strong>{user?.role || 'none'}</strong>.
        </p>
        <Navigate to="/" replace />
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
