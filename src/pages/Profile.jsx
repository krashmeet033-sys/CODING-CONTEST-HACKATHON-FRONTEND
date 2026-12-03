import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Shield,
  LogOut,
  CheckCircle2,
  Server,
  Award,
  KeyRound,
  Eye,
  EyeOff,
  LayoutDashboard,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import axiosClient, { getResolvedBaseURL } from '../api/axiosClient';

export const Profile = () => {
  const { user, isOrganizer, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPw, setShowPw] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [pwSuccess, setPwSuccess] = useState('');
  const [pwError, setPwError] = useState('');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!pwForm.currentPassword || !pwForm.newPassword) {
      setPwError('Current and new passwords are required.');
      return;
    }
    if (pwForm.newPassword.length < 6) {
      setPwError('New password must be at least 6 characters long.');
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwError('New passwords do not match.');
      return;
    }

    try {
      setPwLoading(true);
      setPwError('');
      setPwSuccess('');
      const res = await axiosClient.post('/auth/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwSuccess(res.data?.message || 'Password updated successfully.');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPwError(err.message || 'Failed to update password.');
    } finally {
      setPwLoading(false);
    }
  };

  const roleBadgeVariant = isAdmin ? 'admin' : isOrganizer ? 'organizer' : 'student';
  const sessionLabel = isAdmin
    ? 'Administrator Session'
    : isOrganizer
    ? 'Organizer Session'
    : 'Student Session';
  const dashboardPath = isAdmin
    ? '/admin/dashboard'
    : isOrganizer
    ? '/organizer/dashboard'
    : '/student/dashboard';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Badge variant={roleBadgeVariant} dot size="sm">
              {sessionLabel}
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Account Profile
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Review your account metadata, role permissions, and password security
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link to={dashboardPath}>
            <Button variant="outline" size="sm" icon={LayoutDashboard}>
              Dashboard
            </Button>
          </Link>
          <Button variant="danger" size="sm" icon={LogOut} onClick={handleLogout}>
            Sign Out
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card glow className="p-6 space-y-6 bg-slate-900/90 border-slate-800">
            <div className="flex items-center gap-4 pb-6 border-b border-slate-800">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-600 text-white flex items-center justify-center text-2xl font-black shadow-lg shadow-indigo-500/25 shrink-0">
                {user?.name ? user.name[0].toUpperCase() : 'U'}
              </div>
              <div className="min-w-0">
                <h2 className="text-xl font-bold text-white truncate">{user?.name}</h2>
                <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  <Badge variant={roleBadgeVariant}>{user?.role?.toUpperCase()}</Badge>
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
                  <span className="text-sm font-semibold text-slate-200 block break-all">
                    {user?.email}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-1">
                  <span className="text-[11px] text-slate-500 block">System Role</span>
                  <span className="text-sm font-semibold text-indigo-400 block capitalize">
                    {user?.role}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-1">
                  <span className="text-[11px] text-slate-500 block">Account ID</span>
                  <span className="text-xs font-mono text-slate-300 block truncate">
                    {user?.id || user?._id || 'Verified'}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-800/50 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-indigo-300 flex items-center gap-2">
                <Server className="w-4 h-4 text-indigo-400 shrink-0" />
                Connected Backend:
              </span>
              <span className="font-mono text-indigo-200 truncate max-w-full">
                {getResolvedBaseURL()}
              </span>
            </div>
          </Card>

          {/* Authenticated Change Password Form */}
          <Card className="p-6 bg-slate-900/90 border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-indigo-400" />
                Update Account Password
              </h3>
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="text-xs text-slate-400 hover:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
              >
                {showPw ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showPw ? 'Hide' : 'Show'}</span>
              </button>
            </div>

            {pwSuccess && (
              <Alert
                type="success"
                title="Password Changed"
                message={pwSuccess}
                onClose={() => setPwSuccess('')}
              />
            )}

            {pwError && (
              <Alert
                type="error"
                title="Update Error"
                message={pwError}
                onClose={() => setPwError('')}
              />
            )}

            <form onSubmit={handlePasswordChange} className="space-y-3">
              <div>
                <label
                  htmlFor="profile-curr-pw"
                  className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1"
                >
                  Current Password
                </label>
                <input
                  id="profile-curr-pw"
                  type={showPw ? 'text' : 'password'}
                  required
                  value={pwForm.currentPassword}
                  onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="profile-new-pw"
                    className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1"
                  >
                    New Password
                  </label>
                  <input
                    id="profile-new-pw"
                    type={showPw ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={pwForm.newPassword}
                    onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label
                    htmlFor="profile-confirm-pw"
                    className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1"
                  >
                    Confirm New Password
                  </label>
                  <input
                    id="profile-confirm-pw"
                    type={showPw ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={pwForm.confirmPassword}
                    onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="pt-1 flex justify-end">
                <Button type="submit" variant="primary" size="sm" isLoading={pwLoading}>
                  Save New Password
                </Button>
              </div>
            </form>
          </Card>
        </div>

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
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Contest CRUD & schedule control
                  </li>
                  <li className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Inspect participant rosters & emails
                  </li>
                  <li className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Evaluate & score submissions
                  </li>
                  <li className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Organizer Portal access
                  </li>
                </>
              ) : (
                <>
                  <li className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Browse published hackathons
                  </li>
                  <li className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Assemble, join, and manage squads
                  </li>
                  <li className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Submit & edit deliverables
                  </li>
                  <li className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Single-team-per-contest guard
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
                <strong>Course:</strong> B.Tech CSE
              </div>
              <div>
                <strong>University:</strong> ITM Skills University
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;
