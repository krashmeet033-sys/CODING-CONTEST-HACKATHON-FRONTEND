import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Terminal,
  Calendar,
  Users,
  LayoutDashboard,
  LogIn,
  LogOut,
  UserPlus,
  Shield,
  Menu,
  X,
  User,
} from 'lucide-react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

export const Navbar = () => {
  const { user, isAuthenticated, isOrganizer, isStudent, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
      isActive
        ? 'text-white bg-slate-800 shadow-sm border border-slate-700/60'
        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
              <Terminal className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-base font-extrabold tracking-tight text-white block">
                Code<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">Arena</span>
              </span>
              <span className="text-[10px] font-medium text-slate-400 block -mt-1 tracking-wide">
                Case Study 161
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/events" className={navLinkClass}>
              <Calendar className="w-4 h-4 text-slate-400" />
              Contests & Hackathons
            </NavLink>

            {isAuthenticated && isStudent && (
              <NavLink to="/student/dashboard" className={navLinkClass}>
                <LayoutDashboard className="w-4 h-4 text-indigo-400" />
                Student Dashboard
              </NavLink>
            )}

            {isAuthenticated && isOrganizer && (
              <NavLink to="/organizer/dashboard" className={navLinkClass}>
                <Shield className="w-4 h-4 text-amber-400" />
                Organizer Portal
              </NavLink>
            )}

            {isAuthenticated && isAdmin && (
              <NavLink to="/admin/dashboard" className={navLinkClass}>
                <Shield className="w-4 h-4 text-rose-400" />
                Admin Console
              </NavLink>
            )}
          </nav>

          {/* User Status & Action Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <Link
                  to="/profile"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-colors"
                >
                  <div className="w-7 h-7 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-bold text-xs border border-indigo-500/30">
                    {user?.name ? user.name[0].toUpperCase() : 'U'}
                  </div>
                  <div className="text-left">
                    <span className="text-xs font-semibold text-slate-200 block leading-tight max-w-[120px] truncate">
                      {user?.name}
                    </span>
                    <Badge
                      variant={isAdmin ? 'admin' : isOrganizer ? 'organizer' : 'student'}
                      size="sm"
                      className="text-[10px] py-0 px-1.5"
                    >
                      {user?.role}
                    </Badge>
                  </div>
                </Link>

                <Button
                  variant="outline"
                  size="sm"
                  icon={LogOut}
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <Button variant="ghost" size="sm" icon={LogIn}>
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm" icon={UserPlus}>
                    Register
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-800 bg-slate-950 px-4 pt-2 pb-4 space-y-2">
          <NavLink
            to="/"
            end
            onClick={() => setMobileMenuOpen(false)}
            className={navLinkClass}
          >
            Home
          </NavLink>
          <NavLink
            to="/events"
            onClick={() => setMobileMenuOpen(false)}
            className={navLinkClass}
          >
            <Calendar className="w-4 h-4" />
            Contests & Hackathons
          </NavLink>

          {isAuthenticated && isStudent && (
            <NavLink
              to="/student/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className={navLinkClass}
            >
              <LayoutDashboard className="w-4 h-4 text-indigo-400" />
              Student Dashboard
            </NavLink>
          )}

          {isAuthenticated && isOrganizer && (
            <NavLink
              to="/organizer/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className={navLinkClass}
            >
              <Shield className="w-4 h-4 text-amber-400" />
              Organizer Portal
            </NavLink>
          )}

          {isAuthenticated && isAdmin && (
            <NavLink
              to="/admin/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className={navLinkClass}
            >
              <Shield className="w-4 h-4 text-rose-400" />
              Admin Console
            </NavLink>
          )}

          {isAuthenticated && (
            <NavLink
              to="/profile"
              onClick={() => setMobileMenuOpen(false)}
              className={navLinkClass}
            >
              <User className="w-4 h-4 text-slate-400" />
              Account Profile
            </NavLink>
          )}

          <div className="pt-3 border-t border-slate-800">
            {isAuthenticated ? (
              <div className="flex flex-col gap-2">
                <div className="text-xs text-slate-400">
                  Signed in as <strong className="text-slate-200">{user?.name}</strong> ({user?.role})
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  icon={LogOut}
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full justify-start"
                >
                  Logout
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" size="sm" icon={LogIn} className="w-full">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="primary" size="sm" icon={UserPlus} className="w-full">
                    Register
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
