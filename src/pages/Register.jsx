import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, ArrowRight, Terminal, Eye, EyeOff, Check, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import axiosClient from '../api/axiosClient';

export const Register = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isDuplicate, setIsDuplicate] = useState(false);
  const [isDbDown, setIsDbDown] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    if (error) {
      setError('');
      setIsDuplicate(false);
      setIsDbDown(false);
    }
  };

  const isPasswordLongEnough = formData.password.length >= 6;
  const doPasswordsMatch = formData.password && formData.password === formData.confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = formData.name.trim();
    const cleanEmail = formData.email.trim().toLowerCase();
    const password = formData.password;

    if (cleanName.length < 2) {
      setError('Full name must contain at least 2 characters.');
      return;
    }

    if (!cleanEmail || !password) {
      setError('Email address and password are required.');
      return;
    }

    if (password.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }

    if (password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setIsDuplicate(false);
      setIsDbDown(false);

      const res = await axiosClient.post('/auth/register', {
        name: cleanName,
        email: cleanEmail,
        password,
      });

      const { token, user } = res.data;
      if (!token || !user) {
        throw new Error('Registration completed but server returned invalid user payload.');
      }

      login(token, user);
      navigate('/student/dashboard', { replace: true });
    } catch (err) {
      const serverMsg =
        err.data?.message ||
        err.response?.data?.message ||
        err.message ||
        'Registration failed. Please check your details.';

      setError(serverMsg);
      setIsDbDown(Boolean(err.isDbUnavailable || err.status === 503));

      if (err.status === 409 || serverMsg.includes('already exists')) {
        setIsDuplicate(true);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-8 sm:my-12 px-4">
      <Card glow className="p-6 sm:p-8 border-slate-800 bg-slate-900/90 shadow-2xl backdrop-blur-xl">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 text-white flex items-center justify-center mx-auto mb-3 shadow-lg shadow-indigo-500/25">
            <Terminal className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Create Student Account</h1>
          <p className="text-xs text-slate-400 mt-1">
            Join collegiate hackathons, form squads, and compete
          </p>
        </div>

        {error && (
          <div className="mb-6 space-y-2">
            <Alert
              type={isDbDown ? 'warning' : 'error'}
              title={isDbDown ? 'Database Unavailable' : 'Registration Notice'}
              message={error}
              onClose={() => {
                setError('');
                setIsDbDown(false);
              }}
            />

            {isDuplicate && (
              <div className="p-3 rounded-xl bg-indigo-950/40 border border-indigo-800/60 flex items-center justify-between text-xs text-indigo-300">
                <span>Already have an account?</span>
                <Link
                  to="/login"
                  className="font-semibold text-white underline underline-offset-2 ml-2 hover:text-indigo-200"
                >
                  Sign In Here →
                </Link>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="register-name"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="register-name"
                type="text"
                name="name"
                required
                minLength={2}
                autoComplete="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Rashmeet Kaur"
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="register-email"
                type="email"
                name="email"
                required
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@university.edu"
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Minimum 6 characters"
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-11 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {formData.password && (
              <div className="flex items-center gap-1.5 mt-1.5 text-[11px]">
                {isPasswordLongEnough ? (
                  <span className="text-emerald-400 flex items-center gap-1">
                    <Check className="w-3 h-3" /> Minimum 6 characters met
                  </span>
                ) : (
                  <span className="text-amber-400 flex items-center gap-1">
                    <X className="w-3 h-3" /> At least 6 characters required
                  </span>
                )}
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="register-confirm-password"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="register-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                required
                autoComplete="new-password"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter your password"
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-11 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {formData.confirmPassword && (
              <div className="flex items-center gap-1.5 mt-1.5 text-[11px]">
                {doPasswordsMatch ? (
                  <span className="text-emerald-400 flex items-center gap-1">
                    <Check className="w-3 h-3" /> Passwords match
                  </span>
                ) : (
                  <span className="text-rose-400 flex items-center gap-1">
                    <X className="w-3 h-3" /> Passwords do not match
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800 text-[11px] text-slate-400">
            <strong>Security policy:</strong> Public registrations are granted{' '}
            <span className="text-indigo-400 font-semibold">Student</span> privileges. Faculty organizer privileges are assigned exclusively through administrator verification.
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={loading}
            icon={ArrowRight}
            className="w-full mt-2 shadow-lg shadow-indigo-600/20"
          >
            Create Student Account
          </Button>
        </form>

        <div className="mt-6 text-center text-xs text-slate-400">
          Already registered?{' '}
          <Link
            to="/login"
            className="text-indigo-400 hover:text-indigo-300 font-semibold underline underline-offset-2 transition-colors"
          >
            Sign In Here
          </Link>
        </div>
      </Card>
    </div>
  );
};

export default Register;
