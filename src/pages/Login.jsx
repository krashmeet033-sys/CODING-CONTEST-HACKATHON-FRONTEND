import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LogIn,
  Mail,
  Lock,
  Sparkles,
  ArrowRight,
  Terminal,
  Eye,
  EyeOff,
  CheckCircle2,
  KeyRound,
  AlertCircle,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import axiosClient from '../api/axiosClient';

export const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [activeQuickFill, setActiveQuickFill] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [errorType, setErrorType] = useState(''); // 'not_found' | 'wrong_pass' | 'generic'

  // Password Reset Modal State
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetMessage, setResetMessage] = useState('');
  const [resetError, setResetError] = useState('');

  const from = location.state?.from?.pathname;

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    setActiveQuickFill(null);
    if (error) {
      setError('');
      setErrorType('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = formData.email.trim().toLowerCase();
    const password = formData.password;

    if (!cleanEmail || !password) {
      setError('Please provide both your registered email address and password.');
      setErrorType('generic');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setErrorType('');

      const res = await axiosClient.post('/auth/login', {
        email: cleanEmail,
        password: password,
      });

      const { token, user } = res.data;

      if (!token || !user) {
        throw new Error('Authentication succeeded but server returned invalid user payload.');
      }

      login(token, user);

      // Redirect based on verified database role
      if (from) {
        navigate(from, { replace: true });
      } else if (user.role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else if (user.role === 'organizer') {
        navigate('/organizer/dashboard', { replace: true });
      } else {
        navigate('/student/dashboard', { replace: true });
      }
    } catch (err) {
      console.error('Login error:', err);
      const serverMsg =
        err.data?.message ||
        err.response?.data?.message ||
        err.message ||
        'Authentication failed. Please verify credentials.';

      setError(serverMsg);

      if (serverMsg.includes('No account found')) {
        setErrorType('not_found');
      } else if (serverMsg.includes('Incorrect password')) {
        setErrorType('wrong_pass');
      } else {
        setErrorType('generic');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = (role, email, password) => {
    setFormData({ email, password });
    setActiveQuickFill(role);
    setError('');
    setErrorType('');
  };

  const handleOpenReset = () => {
    setResetEmail(formData.email.trim().toLowerCase() || '');
    setResetNewPassword('');
    setResetError('');
    setResetMessage('');
    setIsResetModalOpen(true);
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = resetEmail.trim().toLowerCase();
    if (!cleanEmail || !resetNewPassword) {
      setResetError('Email and new password are required.');
      return;
    }

    if (resetNewPassword.length < 6) {
      setResetError('New password must contain at least 6 characters.');
      return;
    }

    try {
      setResetLoading(true);
      setResetError('');
      const res = await axiosClient.post('/auth/reset-password', {
        email: cleanEmail,
        newPassword: resetNewPassword,
      });

      setResetMessage(res.data?.message || 'Password reset successfully.');
      setFormData((prev) => ({ ...prev, email: cleanEmail, password: resetNewPassword }));
      setTimeout(() => {
        setIsResetModalOpen(false);
      }, 1800);
    } catch (err) {
      setResetError(
        err.data?.message || err.response?.data?.message || err.message || 'Password reset failed.'
      );
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-10 px-4">
      <Card glow className="p-6 sm:p-8 border-slate-800 bg-slate-900/90 shadow-2xl backdrop-blur-xl">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 text-white flex items-center justify-center mx-auto mb-3 shadow-lg shadow-indigo-500/25">
            <Terminal className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">CodeArena Sign In</h1>
          <p className="text-xs text-slate-400 mt-1">
            Access hackathons, form squads, and manage competitions
          </p>
        </div>

        {error && (
          <div className="mb-6 space-y-2">
            <Alert
              type="error"
              title="Authentication Notice"
              message={error}
              onClose={() => setError('')}
            />

            {errorType === 'not_found' && (
              <div className="p-3 rounded-xl bg-indigo-950/40 border border-indigo-800/60 flex items-center justify-between text-xs text-indigo-300">
                <span>Account not registered yet?</span>
                <Link
                  to="/register"
                  className="font-semibold text-white underline underline-offset-2 ml-2 hover:text-indigo-200"
                >
                  Create Student Account →
                </Link>
              </div>
            )}

            {errorType === 'wrong_pass' && (
              <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-800/60 flex items-center justify-between text-xs text-amber-300">
                <span>Forgot your password?</span>
                <button
                  type="button"
                  onClick={handleOpenReset}
                  className="font-semibold text-white underline underline-offset-2 ml-2 hover:text-amber-200 cursor-pointer"
                >
                  Reset Password →
                </button>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                name="email"
                required
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="e.g. krashmeet033@gmail.com"
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Password
              </label>
              <button
                type="button"
                onClick={handleOpenReset}
                className="text-[11px] text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                required
                autoComplete="current-password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••••••"
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-11 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors focus:outline-none cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={loading}
            icon={ArrowRight}
            className="w-full mt-2 shadow-lg shadow-indigo-600/20"
          >
            Sign In to CodeArena
          </Button>
        </form>

        {/* Demo Accounts Section (For Evaluation Testing) */}
        <div className="mt-8 pt-6 border-t border-slate-800/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Evaluation Demo Accounts:
            </span>
            <span className="text-[10px] text-slate-500">1-click test fill</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleQuickFill('student', 'student@example.com', 'StudentTest2026!')}
              className={`p-2 rounded-xl border text-left transition-all cursor-pointer relative ${
                activeQuickFill === 'student'
                  ? 'bg-indigo-950/40 border-indigo-500/80 ring-1 ring-indigo-500/40 shadow-md'
                  : 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/80'
              }`}
            >
              <div className="flex items-center justify-between mb-0.5">
                <Badge variant="student" size="sm" className="text-[9px] py-0 px-1">
                  Student
                </Badge>
                {activeQuickFill === 'student' && (
                  <CheckCircle2 className="w-3 h-3 text-indigo-400" />
                )}
              </div>
              <div className="text-[11px] font-semibold text-slate-200 truncate">Alex Rivera</div>
            </button>

            <button
              type="button"
              onClick={() => handleQuickFill('organizer', 'organizer@example.com', 'OrganizerTest2026!')}
              className={`p-2 rounded-xl border text-left transition-all cursor-pointer relative ${
                activeQuickFill === 'organizer'
                  ? 'bg-indigo-950/40 border-indigo-500/80 ring-1 ring-indigo-500/40 shadow-md'
                  : 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/80'
              }`}
            >
              <div className="flex items-center justify-between mb-0.5">
                <Badge variant="organizer" size="sm" className="text-[9px] py-0 px-1">
                  Organizer
                </Badge>
                {activeQuickFill === 'organizer' && (
                  <CheckCircle2 className="w-3 h-3 text-indigo-400" />
                )}
              </div>
              <div className="text-[11px] font-semibold text-slate-200 truncate">Prof. Jenkins</div>
            </button>

            <button
              type="button"
              onClick={() => handleQuickFill('admin', 'admin@example.com', 'AdminTest2026!')}
              className={`p-2 rounded-xl border text-left transition-all cursor-pointer relative ${
                activeQuickFill === 'admin'
                  ? 'bg-indigo-950/40 border-indigo-500/80 ring-1 ring-indigo-500/40 shadow-md'
                  : 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/80'
              }`}
            >
              <div className="flex items-center justify-between mb-0.5">
                <Badge variant="danger" size="sm" className="text-[9px] py-0 px-1">
                  Admin
                </Badge>
                {activeQuickFill === 'admin' && (
                  <CheckCircle2 className="w-3 h-3 text-indigo-400" />
                )}
              </div>
              <div className="text-[11px] font-semibold text-slate-200 truncate">Sys Admin</div>
            </button>
          </div>
        </div>

        <div className="mt-6 text-center text-xs text-slate-400">
          Don't have an account yet?{' '}
          <Link
            to="/register"
            className="text-indigo-400 hover:text-indigo-300 font-semibold underline underline-offset-2 transition-colors"
          >
            Register as a Student
          </Link>
        </div>
      </Card>

      {/* PASSWORD RESET MODAL */}
      <Modal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        title="Reset Account Password"
        size="md"
      >
        <form onSubmit={handleResetSubmit} className="space-y-4">
          <p className="text-xs text-slate-400 leading-relaxed">
            Enter your registered account email address and choose a new secure password.
          </p>

          {resetMessage && (
            <Alert
              type="success"
              title="Password Reset"
              message={resetMessage}
              onClose={() => setResetMessage('')}
            />
          )}

          {resetError && (
            <Alert
              type="error"
              title="Reset Failed"
              message={resetError}
              onClose={() => setResetError('')}
            />
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Registered Email Address
            </label>
            <input
              type="email"
              required
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="e.g. krashmeet033@gmail.com"
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              New Password (min 6 characters)
            </label>
            <input
              type="password"
              required
              value={resetNewPassword}
              onChange={(e) => setResetNewPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => setIsResetModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={resetLoading}
              icon={KeyRound}
            >
              Update Password
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Login;
