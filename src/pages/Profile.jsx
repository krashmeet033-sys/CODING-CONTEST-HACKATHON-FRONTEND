import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Shield,
  Key,
  GraduationCap,
  LogOut,
  Calendar,
  Layers,
  Terminal,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';

export const Profile = () => {
  const { user, isOrganizer, isStudent, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant={isOrganizer ? 'organizer' : 'student'} dot>
              {isOrganizer ? 'Organizer Account' : 'Student Account'}
            </Badge>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Account Profile
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Review your credentials, permissions, and academic system status
          </p>
        </div>

        <Button variant="danger" size="sm" icon={LogOut} onClick={handleLogout}>
          Sign Out
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Profile Details Card */}
        <Card glow className="md:col-span-2 space-y-6">
          <div className="flex items-center gap-4 pb-6 border-b border-slate-800">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center text-2xl font-black shadow-lg shadow-indigo-500/30">
              {user?.name ? user.name[0].toUpperCase() : 'U'}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{user?.name}</h2>
              <p className="text-xs text-slate-400">{user?.email}</p>
              <div className="flex gap-2 mt-2">
                <Badge variant={isOrganizer ? 'organizer' : 'student'}>
                  {user?.role?.toUpperCase()}
                </Badge>
                <Badge variant="open" dot>
                  Verified Session
                </Badge>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Account Attributes
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
                <span className="text-[11px] text-slate-500 block">Full Name</span>
                <span className="text-sm font-semibold text-slate-200 block">{user?.name}</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
                <span className="text-[11px] text-slate-500 block">Email Address</span>
                <span className="text-sm font-semibold text-slate-200 block">{user?.email}</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
                <span className="text-[11px] text-slate-500 block">System Role</span>
                <span className="text-sm font-semibold text-indigo-400 block capitalize">{user?.role}</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
                <span className="text-[11px] text-slate-500 block">Account ID</span>
                <span className="text-xs font-mono text-slate-300 block truncate">{user?.id || user?._id || 'Verified'}</span>
              </div>
            </div>
          </div>
        </Card>

        {/* System & Privileges Info Card */}
        <div className="space-y-6">
          <Card>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Shield className="w-4 h-4 text-indigo-400" />
              Role Privileges
            </h3>
            <ul className="space-y-2.5 text-xs text-slate-300">
              {isOrganizer ? (
                <>
                  <li className="flex items-center gap-2 text-emerald-400">
                    <span>✓</span> Full Event CRUD authority
                  </li>
                  <li className="flex items-center gap-2 text-emerald-400">
                    <span>✓</span> Inspect full team rosters & emails
                  </li>
                  <li className="flex items-center gap-2 text-emerald-400">
                    <span>✓</span> Define dynamic `maxTeamSize`
                  </li>
                  <li className="flex items-center gap-2 text-emerald-400">
                    <span>✓</span> Organizer Dashboard access
                  </li>
                </>
              ) : (
                <>
                  <li className="flex items-center gap-2 text-emerald-400">
                    <span>✓</span> Browse public hackathons
                  </li>
                  <li className="flex items-center gap-2 text-emerald-400">
                    <span>✓</span> Create squads & teams
                  </li>
                  <li className="flex items-center gap-2 text-emerald-400">
                    <span>✓</span> Join squads with open capacity
                  </li>
                  <li className="flex items-center gap-2 text-emerald-400">
                    <span>✓</span> Single-team-per-contest safety
                  </li>
                </>
              )}
            </ul>
          </Card>

          <Card>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-indigo-400" />
              Project Info
            </h3>
            <div className="space-y-2 text-xs text-slate-400">
              <div>
                <strong>Case Study:</strong> 161
              </div>
              <div>
                <strong>Student:</strong> Rashmeet Kaur Nanade
              </div>
              <div>
                <strong>Course:</strong> B.Tech CSE
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;
