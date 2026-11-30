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
  CheckCircle2,
  Server,
  Award,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import axiosClient from '../api/axiosClient';

export const Profile = () => {
  const { user, isOrganizer, isStudent, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Badge variant={isOrganizer ? 'organizer' : 'student'} dot size="sm">
              {isOrganizer ? 'Organizer Session' : 'Student Session'}
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Account Profile
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Review your credentials, permissions, and academic system status
          </p>
        </div>

        <Button variant="danger" size="sm" icon={LogOut} onClick={handleLogout}>
          Sign Out
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Profile Details Card */}
        <Card glow className="md:col-span-2 p-6 space-y-6 bg-slate-900/90 border-slate-800">
          <div className="flex items-center gap-4 pb-6 border-b border-slate-800">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-600 text-white flex items-center justify-center text-2xl font-black shadow-lg shadow-indigo-500/25">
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
                  Active JWT Token
                </Badge>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Account Metadata
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-1">
                <span className="text-[11px] text-slate-500 block">Full Name</span>
                <span className="text-sm font-semibold text-slate-200 block">{user?.name}</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-1">
                <span className="text-[11px] text-slate-500 block">Email Address</span>
                <span className="text-sm font-semibold text-slate-200 block">{user?.email}</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-1">
                <span className="text-[11px] text-slate-500 block">System Role</span>
                <span className="text-sm font-semibold text-indigo-400 block capitalize">{user?.role}</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-1">
                <span className="text-[11px] text-slate-500 block">Account ID</span>
                <span className="text-xs font-mono text-slate-300 block truncate">{user?.id || user?._id || 'Verified'}</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-800/50 flex items-center justify-between text-xs">
            <span className="text-indigo-300 flex items-center gap-2">
              <Server className="w-4 h-4 text-indigo-400" />
              Connected Backend:
            </span>
            <span className="font-mono text-indigo-200 truncate max-w-[280px]">
              {axiosClient.defaults.baseURL || '/api'}
            </span>
          </div>
        </Card>

        {/* System & Privileges Info Card */}
        <div className="space-y-6">
          <Card className="p-5 bg-slate-900/90 border-slate-800">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Shield className="w-4 h-4 text-indigo-400" />
              Role Permissions
            </h3>
            <ul className="space-y-2.5 text-xs text-slate-300">
              {isAdmin ? (
                <>
                  <li className="flex items-center gap-2 text-rose-400">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Root Admin Console access
                  </li>
                  <li className="flex items-center gap-2 text-rose-400">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Promote & assign system roles
                  </li>
                  <li className="flex items-center gap-2 text-rose-400">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Full governance authority
                  </li>
                </>
              ) : isOrganizer ? (
                <>
                  <li className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Full Contest CRUD authority
                  </li>
                  <li className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Inspect participant rosters & emails
                  </li>
                  <li className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Configure dynamic maxTeamSize
                  </li>
                  <li className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Organizer Dashboard access
                  </li>
                </>
              ) : (
                <>
                  <li className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Browse published hackathons
                  </li>
                  <li className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Assemble and lead squads
                  </li>
                  <li className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Join squads with open capacity
                  </li>
                  <li className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Single-team-per-contest safety
                  </li>
                </>
              )}
            </ul>
          </Card>

          <Card className="p-5 bg-slate-900/90 border-slate-800">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Award className="w-4 h-4 text-indigo-400" />
              Academic Info
            </h3>
            <div className="space-y-2 text-xs text-slate-400">
              <div>
                <strong>Case Study:</strong> 161
              </div>
              <div>
                <strong>Student:</strong> Rashmeet Kaur Nanade
              </div>
              <div>
                <strong>Degree:</strong> B.Tech CSE Final Project
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;
