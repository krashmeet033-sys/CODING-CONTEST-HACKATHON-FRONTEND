import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Terminal,
  Calendar,
  Users,
  Trophy,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Server,
  Layers,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import axiosClient from '../api/axiosClient';

export const Landing = () => {
  const { user, isAuthenticated, isOrganizer, isStudent } = useAuth();
  const [backendStatus, setBackendStatus] = useState({
    checking: true,
    online: false,
    message: '',
  });

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const res = await axiosClient.get('/events');
        setBackendStatus({
          checking: false,
          online: true,
          message: 'Connected to Live REST Backend',
        });
      } catch (err) {
        setBackendStatus({
          checking: false,
          online: false,
          message: err.message || 'Connecting to backend...',
        });
      }
    };

    checkHealth();
  }, []);

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Hero Section */}
      <section className="text-center py-12 md:py-16">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-950/60 border border-indigo-700/50 text-indigo-300 text-xs font-medium mb-6 backdrop-blur-sm">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>Case Study 161 • B.Tech CSE Final Project</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-tight mb-6">
          Code<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-violet-400 to-indigo-300">Arena</span> <br className="hidden sm:inline" />
          <span className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-300 block mt-2">
            Coding Contest & Hackathon Management System
          </span>
        </h1>

        <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto mb-8 leading-relaxed">
          A centralized, role-based platform designed to coordinate collegiate hackathons, enforce team-size caps, prevent duplicate registrations, and empower students and organizers.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link to="/events">
            <Button variant="primary" size="lg" icon={Calendar}>
              Browse Competitions
            </Button>
          </Link>

          {!isAuthenticated ? (
            <Link to="/login">
              <Button variant="outline" size="lg" icon={ArrowRight}>
                Enter Portal
              </Button>
            </Link>
          ) : isOrganizer ? (
            <Link to="/organizer/dashboard">
              <Button variant="secondary" size="lg" icon={ShieldCheck}>
                Go to Organizer Dashboard
              </Button>
            </Link>
          ) : (
            <Link to="/student/dashboard">
              <Button variant="secondary" size="lg" icon={Users}>
                Go to Student Dashboard
              </Button>
            </Link>
          )}
        </div>

        {/* Backend API Status Pill */}
        <div className="mt-8 inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 shadow-inner">
          <Server className="w-4 h-4 text-slate-400" />
          <span>Backend Connection:</span>
          {backendStatus.checking ? (
            <span className="text-amber-400 animate-pulse font-medium">Checking API...</span>
          ) : backendStatus.online ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              REST API Online (Port 5000)
            </span>
          ) : (
            <span className="text-amber-400 font-medium">
              Ready for local startup
            </span>
          )}
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="py-12 border-t border-slate-800/60">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
            System Pillars & Capabilities
          </h2>
          <p className="text-sm text-slate-400 max-w-xl mx-auto">
            Strictly integrated with the existing Node.js, Express.js, MongoDB Atlas backend.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card hoverEffect glow>
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">
              Role-Based Access
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              Strict separation of permissions between <strong>Student</strong> and <strong>Organizer</strong> accounts with JWT authentication.
            </p>
            <div className="flex gap-2">
              <Badge variant="student">Student</Badge>
              <Badge variant="organizer">Organizer</Badge>
            </div>
          </Card>

          <Card hoverEffect>
            <div className="w-12 h-12 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-400 flex items-center justify-center mb-4">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">
              Event Management
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              Organizers publish and govern contests with configurable team limits (`maxTeamSize`), live roster inspections, and full CRUD operations.
            </p>
            <div className="flex gap-2">
              <Badge variant="info">Full CRUD</Badge>
              <Badge variant="open" dot>Capacity Limits</Badge>
            </div>
          </Card>

          <Card hoverEffect>
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">
              Safe Team Coordination
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              Students create or join teams with database-enforced capacity caps and single-team-per-event validation.
            </p>
            <div className="flex gap-2">
              <Badge variant="open">Auto-Roster</Badge>
              <Badge variant="neutral">Capacity Guards</Badge>
            </div>
          </Card>
        </div>
      </section>

      {/* Attribution Box */}
      <section className="mt-8 p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-lg font-bold text-white mb-1">
              B.Tech Final Year Academic Project
            </h3>
            <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
              Designed and developed by <strong>Rashmeet Kaur Nanade</strong> (Case Study 161).
              Connected to existing backend repository with zero fake endpoints.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link to="/events">
              <Button variant="primary" size="md">
                View Competitions
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
