import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../ui/LoadingSpinner';
import Button from '../ui/Button';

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
    if (user?.role === 'admin') {
      return <Navigate to="/admin/dashboard" replace />;
    }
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
    let accessDeniedMessage = `This portal requires the ${requiredRole} role. Your current role is ${user?.role || 'none'}.`;

    if (requiredRole === 'organizer' && user?.role === 'student') {
      accessDeniedMessage =
        'Organizer access denied. Your account does not have organizer privileges. Please contact the platform administrator.';
    } else if (requiredRole === 'admin') {
      accessDeniedMessage =
        'Admin access denied. Explicit administrator privileges required.';
    }

    const fallbackDashboard =
      user?.role === 'admin'
        ? '/admin/dashboard'
        : user?.role === 'organizer'
        ? '/organizer/dashboard'
        : '/student/dashboard';

    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-slate-900 border border-rose-800/60 rounded-2xl text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-rose-400">Access Restricted</h2>
        <p className="text-xs text-slate-300 leading-relaxed">
          {accessDeniedMessage}
        </p>
        <div className="pt-2">
          <Link to={fallbackDashboard}>
            <Button variant="outline" size="sm" icon={ArrowLeft}>
              Return to Your Dashboard
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
