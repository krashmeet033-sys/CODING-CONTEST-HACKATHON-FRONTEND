import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Users,
  Trophy,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Server,
  ChevronRight,
  Award,
  Globe,
  Clock,
  Tag,
  AlertTriangle,
  Shield,
  FileCode,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import axiosClient from '../api/axiosClient';

export const Landing = () => {
  const { isAuthenticated, isOrganizer, isAdmin } = useAuth();
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState(null);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [backendStatus, setBackendStatus] = useState({
    checking: true,
    online: false,
    dbConnected: false,
    message: 'Probing backend API...',
  });

  const fetchData = async () => {
    try {
      setLoadingEvents(true);
      setBackendStatus((prev) => ({
        ...prev,
        checking: true,
        message: 'Probing backend API...',
      }));

      const [healthRes, eventsRes, statsRes] = await Promise.allSettled([
        axiosClient.get('/health'),
        axiosClient.get('/events'),
        axiosClient.get('/events/stats'),
      ]);

      if (eventsRes.status === 'fulfilled') {
        setEvents(eventsRes.value.data?.events || []);
      }
      if (statsRes.status === 'fulfilled') {
        setStats(statsRes.value.data?.stats || null);
      }

      if (healthRes.status === 'fulfilled' && healthRes.value.data?.database?.connected) {
        setBackendStatus({
          checking: false,
          online: true,
          dbConnected: true,
          message: 'Backend API & MongoDB Atlas Connected',
        });
      } else if (eventsRes.status === 'fulfilled') {
        setBackendStatus({
          checking: false,
          online: true,
          dbConnected: true,
          message: 'Connected to Live REST Backend',
        });
      } else {
        const err =
          healthRes.status === 'rejected'
            ? healthRes.reason
            : eventsRes.status === 'rejected'
            ? eventsRes.reason
            : null;
        setBackendStatus({
          checking: false,
          online: !err?.isNetworkError,
          dbConnected: false,
          message:
            err?.message ||
            'Database connection unavailable. Please verify MongoDB Atlas connection.',
        });
      }
    } catch (err) {
      setBackendStatus({
        checking: false,
        online: false,
        dbConnected: false,
        message: err.message || 'Backend service unavailable',
      });
    } finally {
      setLoadingEvents(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getPortalTarget = () => {
    if (isAdmin) return { to: '/admin/dashboard', label: 'Admin Console', icon: ShieldCheck };
    if (isOrganizer) return { to: '/organizer/dashboard', label: 'Organizer Dashboard', icon: ShieldCheck };
    return { to: '/student/dashboard', label: 'Student Dashboard', icon: Users };
  };

  const portalTarget = getPortalTarget();

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-16 sm:space-y-24">
      {/* Hero Section */}
      <section className="text-center pt-6 pb-4 md:py-14 relative">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-950/70 border border-indigo-700/50 text-indigo-300 text-xs font-semibold mb-6 shadow-sm backdrop-blur-md">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
          <span>ITM Skills University • Case Study 161 • B.Tech CSE</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white max-w-4xl mx-auto leading-[1.12] mb-6">
          Architected for Collegiate{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-sky-300 to-violet-400">
            Hackathons & Coding Contests
          </span>
        </h1>

        <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed font-normal">
          CodeArena unifies contest publishing, squad formation with strict capacity guards, project deliverable submissions, multi-criteria judging, and live competition leaderboards.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link to="/events">
            <Button variant="primary" size="lg" icon={Calendar} className="shadow-xl shadow-indigo-600/25">
              Browse Competitions
            </Button>
          </Link>

          {!isAuthenticated ? (
            <Link to="/login">
              <Button variant="outline" size="lg" icon={ArrowRight}>
                Sign In to Portal
              </Button>
            </Link>
          ) : (
            <Link to={portalTarget.to}>
              <Button variant="secondary" size="lg" icon={portalTarget.icon}>
                {portalTarget.label}
              </Button>
            </Link>
          )}
        </div>

        {/* Accurate Live System Status Indicator */}
        <div className="mt-10 inline-flex flex-wrap items-center justify-center gap-2.5 px-4 py-2 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300 backdrop-blur-md shadow-inner max-w-full">
          <Server className="w-4 h-4 text-slate-400 shrink-0" />
          <span className="text-slate-400">System Status:</span>
          {backendStatus.checking ? (
            <span className="text-amber-400 animate-pulse font-medium">Probing Live API...</span>
          ) : backendStatus.dbConnected ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {backendStatus.message}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-amber-400 font-medium text-left">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>{backendStatus.message}</span>
            </span>
          )}
        </div>
      </section>

      {/* Live Database Platform Metrics */}
      <section aria-label="Platform Statistics" className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm text-center">
          <div className="text-3xl sm:text-4xl font-black text-indigo-400 mb-1">
            {stats ? stats.totalEvents : backendStatus.checking ? '—' : events.length}
          </div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Published Contests
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {stats ? `${stats.activeEvents} open / live` : 'Synced from MongoDB'}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm text-center">
          <div className="text-3xl sm:text-4xl font-black text-violet-400 mb-1">
            {stats ? stats.totalTeams : '—'}
          </div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Formed Squads
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Capacity-verified teams</div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm text-center">
          <div className="text-3xl sm:text-4xl font-black text-sky-400 mb-1">
            {stats ? stats.totalParticipants : '—'}
          </div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Contest Enrollments
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Unique student entries</div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm text-center">
          <div className="text-3xl sm:text-4xl font-black text-emerald-400 mb-1">
            {stats ? stats.totalSubmissions : '—'}
          </div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Project Submissions
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {stats ? `${stats.totalEvaluations} judge evaluations` : 'Live repository tracking'}
          </div>
        </div>
      </section>

      {/* Core Platform Capabilities */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            How CodeArena Operates
          </h2>
          <p className="text-sm text-slate-400 mt-2">
            End-to-end competition workflow engineered for students, organizers, and administrators.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <Card glow className="p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-bold text-sm">
              01
            </div>
            <h3 className="text-base font-bold text-white">Event Publication</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Organizers configure hackathons with tracks, prize pools, dates, submission deadlines, and strict max team sizes.
            </p>
          </Card>

          <Card glow className="p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-violet-600/20 text-violet-400 border border-violet-500/30 flex items-center justify-center font-bold text-sm">
              02
            </div>
            <h3 className="text-base font-bold text-white">Squad Formation</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Students create teams or join open squads with automatic single-team-per-event and capacity enforcement.
            </p>
          </Card>

          <Card glow className="p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-sky-600/20 text-sky-400 border border-sky-500/30 flex items-center justify-center font-bold text-sm">
              03
            </div>
            <h3 className="text-base font-bold text-white">Project Delivery</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Squads submit repository links, live demos, and track selections before the event deadline closes.
            </p>
          </Card>

          <Card glow className="p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-sm">
              04
            </div>
            <h3 className="text-base font-bold text-white">Judging & Rankings</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Organizers evaluate projects across Innovation, Technical, Design/UX, and Presentation for live leaderboards.
            </p>
          </Card>
        </div>
      </section>

      {/* Featured Live Competitions Section */}
      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
              <Trophy className="w-6 h-6 text-amber-400" />
              Live Competitions
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Published contests retrieved directly from the backend database
            </p>
          </div>

          <Link to="/events">
            <Button variant="outline" size="sm" icon={ChevronRight}>
              View All Contests
            </Button>
          </Link>
        </div>

        {loadingEvents ? (
          <div className="py-12 text-center text-sm text-slate-400">
            Loading active competitions from backend...
          </div>
        ) : !backendStatus.dbConnected ? (
          <div className="p-8 rounded-2xl bg-amber-950/20 border border-amber-800/50 text-center space-y-3">
            <AlertTriangle className="w-7 h-7 text-amber-400 mx-auto" />
            <p className="text-sm font-semibold text-amber-300">
              {backendStatus.online ? 'Database Connection Unavailable' : 'Backend Server Unreachable'}
            </p>
            <p className="text-xs text-slate-300 max-w-lg mx-auto">{backendStatus.message}</p>
            <div className="pt-1">
              <Button variant="outline" size="sm" icon={RefreshCw} onClick={fetchData}>
                Retry Connection
              </Button>
            </div>
          </div>
        ) : events.length === 0 ? (
          <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800 text-center">
            <p className="text-sm text-slate-300">No competitions published yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.slice(0, 3).map((event) => (
              <Card
                key={event._id}
                hoverEffect
                glow
                className="flex flex-col justify-between p-6 bg-slate-900/80 border-slate-800/80"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-indigo-950/70 text-indigo-300 border border-indigo-700/40 capitalize">
                      <Globe className="w-3 h-3" />
                      {event.format || 'online'} • Max {event.maxTeamSize}
                    </span>
                    <Badge variant="open" size="sm" dot className="capitalize">
                      {event.status || 'open'}
                    </Badge>
                  </div>

                  <h3 className="text-lg font-bold text-white mb-2 leading-snug">
                    {event.name}
                  </h3>

                  {event.prizePool && (
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 mb-3">
                      <Trophy className="w-3.5 h-3.5 text-amber-400" />
                      Prize Pool: {event.prizePool}
                    </div>
                  )}

                  <p className="text-xs text-slate-400 mb-3 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-indigo-400" />
                    Organized by: <strong className="text-slate-300">{event.organizer?.name || 'Faculty Organizer'}</strong>
                  </p>

                  {Array.isArray(event.tracks) && event.tracks.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {event.tracks.slice(0, 2).map((t, i) => (
                        <span key={i} className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700/60">
                          <Tag className="w-2.5 h-2.5 text-indigo-400" />
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-500" />
                    {event.registrationDeadline
                      ? `Closes ${new Date(event.registrationDeadline).toLocaleDateString()}`
                      : new Date(event.createdAt).toLocaleDateString()}
                  </span>
                  <Link to={`/events/${event._id}`}>
                    <Button variant="primary" size="sm" icon={ArrowRight}>
                      View Roster
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Academic Project Attribution Box */}
      <section className="p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-indigo-400 text-xs font-semibold">
              <Award className="w-4 h-4" />
              <span>ITM Skills University • B.Tech Computer Science Engineering</span>
            </div>
            <h3 className="text-xl font-bold text-white">
              CodeArena — Coding Contest and Hackathon Management System
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
              Student: <strong className="text-slate-200">Rashmeet Kaur Nanade</strong> • Case Study Number:{' '}
              <strong className="text-slate-200">161</strong>. Built with React.js, Vite, Node.js, Express.js, MongoDB Atlas, and JWT Authentication.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link to="/events">
              <Button variant="primary" size="md" icon={FileCode}>
                Explore Directory
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
