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
  Code2,
  Lock,
  ChevronRight,
  Award,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import axiosClient from '../api/axiosClient';

export const Landing = () => {
  const { isAuthenticated, isOrganizer } = useAuth();
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [backendStatus, setBackendStatus] = useState({
    checking: true,
    online: false,
    message: '',
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axiosClient.get('/events');
        setEvents(res.data?.events || []);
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
      } finally {
        setLoadingEvents(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-16 sm:space-y-24">
      {/* Hero Section */}
      <section className="text-center pt-8 pb-4 md:py-16 relative">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-950/70 border border-indigo-700/50 text-indigo-300 text-xs font-semibold mb-6 shadow-sm backdrop-blur-md">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
          <span>Case Study 161 • B.Tech CSE Final Project</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white max-w-4xl mx-auto leading-[1.15] mb-6">
          Architected for Collegiate <br className="hidden sm:inline" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-sky-300 to-violet-400">
            Hackathons & Coding Contests
          </span>
        </h1>

        <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed font-normal">
          CodeArena streamlines contest management with role-based JWT authorization, strictly enforced team size limits, duplicate registration safeguards, and live student-organizer rosters.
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
                Enter Portal
              </Button>
            </Link>
          ) : isOrganizer ? (
            <Link to="/organizer/dashboard">
              <Button variant="secondary" size="lg" icon={ShieldCheck}>
                Organizer Dashboard
              </Button>
            </Link>
          ) : (
            <Link to="/student/dashboard">
              <Button variant="secondary" size="lg" icon={Users}>
                Student Dashboard
              </Button>
            </Link>
          )}
        </div>

        {/* Live Backend Connection Indicator */}
        <div className="mt-10 inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300 backdrop-blur-md shadow-inner">
          <Server className="w-4 h-4 text-slate-400" />
          <span className="text-slate-400">System Status:</span>
          {backendStatus.checking ? (
            <span className="text-amber-400 animate-pulse font-medium">Probing REST API...</span>
          ) : backendStatus.online ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              REST API Online (Port 5000)
            </span>
          ) : (
            <span className="text-amber-400 font-medium">Ready for local server</span>
          )}
        </div>
      </section>

      {/* Stats Counter Bar */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm text-center">
          <div className="text-3xl sm:text-4xl font-black text-indigo-400 mb-1">
            {events.length > 0 ? events.length : '3+'}
          </div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Active Contests
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm text-center">
          <div className="text-3xl sm:text-4xl font-black text-violet-400 mb-1">
            100%
          </div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Role-Guarded APIs
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm text-center">
          <div className="text-3xl sm:text-4xl font-black text-sky-400 mb-1">
            Strict
          </div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Team-Size Guards
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm text-center">
          <div className="text-3xl sm:text-4xl font-black text-emerald-400 mb-1">
            Zero
          </div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Duplicate Enrolls
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            How CodeArena Operates
          </h2>
          <p className="text-sm text-slate-400 mt-2">
            A cohesive workflow engineered for both contest organizers and participating students.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card glow className="relative p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-bold text-sm">
              01
            </div>
            <h3 className="text-lg font-bold text-white">Event Publication</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Faculty organizers create hackathons and configure strict parameters like maximum allowed team size (<code className="text-indigo-300">maxTeamSize</code>).
            </p>
          </Card>

          <Card glow className="relative p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-violet-600/20 text-violet-400 border border-violet-500/30 flex items-center justify-center font-bold text-sm">
              02
            </div>
            <h3 className="text-lg font-bold text-white">Squad Formation</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Students browse available contests and can either create a new team as leader or join an existing open squad before team capacity fills up.
            </p>
          </Card>

          <Card glow className="relative p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-sm">
              03
            </div>
            <h3 className="text-lg font-bold text-white">Governance & Rosters</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Organizers access live rosters with full participant details and email addresses, while student views protect teammate privacy with safe summaries.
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
              Registered contests ready for student squad formation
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
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-indigo-950/70 text-indigo-300 border border-indigo-700/40">
                      Max Team: {event.maxTeamSize}
                    </span>
                    <Badge variant="open" size="sm" dot>
                      Active
                    </Badge>
                  </div>

                  <h3 className="text-lg font-bold text-white mb-2 leading-snug">
                    {event.name}
                  </h3>

                  <p className="text-xs text-slate-400 mb-4">
                    Organized by: <strong className="text-slate-300">{event.organizer?.name || 'Prof. Jenkins'}</strong>
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">
                    {new Date(event.createdAt).toLocaleDateString()}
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
              <span>B.Tech Computer Science Engineering Final Project</span>
            </div>
            <h3 className="text-xl font-bold text-white">
              Coding Contest and Hackathon Management System
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
              Student: <strong className="text-slate-200">Rashmeet Kaur Nanade</strong> • Case Study Number: <strong className="text-slate-200">161</strong>.
              Built with React, Vite, Node.js, Express.js, MongoDB Atlas, and JWT Authentication.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link to="/events">
              <Button variant="primary" size="md">
                Launch Portal
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
