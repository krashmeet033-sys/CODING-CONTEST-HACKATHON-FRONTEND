import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogIn, Mail, Lock, Sparkles, ArrowRight, Terminal, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import Badge from '../components/ui/Badge';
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

  const from = location.state?.from?.pathname;

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    setActiveQuickFill(null);
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = formData.email.trim().toLowerCase();
    const password = formData.password;

    if (!cleanEmail || !password) {
      setError('Please provide both your registered email and password.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const res = await axiosClient.post('/auth/login', {
        email: cleanEmail,
        password: password,
      });

      const { token, user } = res.data;
      login(token, user);

      if (from) {
        navigate(from, { replace: true });
      } else if (user.role === 'organizer') {
        navigate('/organizer/dashboard', { replace: true });
      } else {
        navigate('/student/dashboard', { replace: true });
      }
    } catch (err) {
      console.error('Login error:', err);
      const serverMsg = err.response?.data?.message || err.message;
      if (serverMsg.includes('Invalid email or password')) {
        setError('Invalid credentials. Use the Demo Quick-Fill accounts below to log in immediately.');
      } else {
        setError(serverMsg || 'Authentication failed. Please verify credentials or connection.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = (role, email, password) => {
    setFormData({ email, password });
    setActiveQuickFill(role);
    setError('');
  };

  return (
    <div className="max-w-md mx-auto my-12 px-4">
      <Card glow className="p-6 sm:p-8 border-slate-800 bg-slate-900/90 shadow-2xl backdrop-blur-xl">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 text-white flex items-center justify-center mx-auto mb-3 shadow-lg shadow-indigo-500/25">
            <Terminal className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">CodeArena Sign In</h1>
          <p className="text-xs text-slate-400 mt-1">
            Access hackathons, form squads, and manage competitions
          </p>
        </div>

        {error && (
          <Alert
            type="error"
            title="Authentication Error"
            message={error}
            onClose={() => setError('')}
            className="mb-6"
          />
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
                placeholder="you@example.com"
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Password
              </label>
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
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors focus:outline-none"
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

        {/* Quick Demo Logins */}
        <div className="mt-8 pt-6 border-t border-slate-800/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Demo Quick-Fill Accounts:
            </span>
            <span className="text-[10px] text-slate-400">One-click populate</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleQuickFill('student', 'student@example.com', 'StudentTest2026!')}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer relative ${
                activeQuickFill === 'student'
                  ? 'bg-indigo-950/40 border-indigo-500/80 ring-1 ring-indigo-500/40 shadow-md'
                  : 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/80 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <Badge variant="student" size="sm" className="text-[10px] py-0 px-1.5">
                  Student
                </Badge>
                {activeQuickFill === 'student' && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
                )}
              </div>
              <div className="text-xs font-semibold text-slate-200 truncate">Alex Rivera</div>
              <div className="text-[10px] text-slate-400 truncate">student@example.com</div>
            </button>

            <button
              type="button"
              onClick={() => handleQuickFill('organizer', 'organizer@example.com', 'OrganizerTest2026!')}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer relative ${
                activeQuickFill === 'organizer'
                  ? 'bg-indigo-950/40 border-indigo-500/80 ring-1 ring-indigo-500/40 shadow-md'
                  : 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/80 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <Badge variant="organizer" size="sm" className="text-[10px] py-0 px-1.5">
                  Organizer
                </Badge>
                {activeQuickFill === 'organizer' && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
                )}
              </div>
              <div className="text-xs font-semibold text-slate-200 truncate">Prof. Jenkins</div>
              <div className="text-[10px] text-slate-400 truncate">organizer@example.com</div>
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
    </div>
  );
};

export default Login;
