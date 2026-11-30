import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Users,
  Trophy,
  ExternalLink,
  Sparkles,
  Search,
  ArrowRight,
  SlidersHorizontal,
  Clock,
  Shield,
} from 'lucide-react';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import axiosClient from '../api/axiosClient';

export const Events = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'oldest' | 'size-desc' | 'size-asc'

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await axiosClient.get('/events');
        setEvents(res.data?.events || []);
      } catch (err) {
        setError(err.message || 'Failed to fetch competitions from backend');
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const filteredEvents = events
    .filter((e) =>
      e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (e.organizer?.name && e.organizer.name.toLowerCase().includes(searchQuery.toLowerCase()))
    )
    .sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === 'size-desc') return b.maxTeamSize - a.maxTeamSize;
      if (sortBy === 'size-asc') return a.maxTeamSize - b.maxTeamSize;
      return 0;
    });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="p-1.5 rounded-lg bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
              <Calendar className="w-4 h-4" />
            </span>
            <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">
              Official Directory
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Contests & Hackathons
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Browse published competitions, evaluate team limits, and register your squad.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          <Badge variant="open" dot size="md">
            {events.length} Active Contest{events.length !== 1 ? 's' : ''}
          </Badge>
        </div>
      </div>

      {/* Search & Sort Filters Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by contest title or faculty organizer..."
            className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors shadow-inner"
          />
        </div>

        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-slate-400 shrink-0 hidden sm:block" />
          <span className="text-xs text-slate-400 hidden sm:inline">Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
          >
            <option value="newest">Recently Published</option>
            <option value="oldest">Earliest Published</option>
            <option value="size-desc">Team Size: Large to Small</option>
            <option value="size-asc">Team Size: Small to Large</option>
          </select>
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <LoadingSpinner message="Querying live contests from backend..." />
      ) : error ? (
        <div className="p-6 rounded-2xl bg-amber-950/30 border border-amber-800/60 text-center max-w-lg mx-auto">
          <p className="text-amber-300 font-semibold mb-1">Backend Notice</p>
          <p className="text-xs text-amber-200/80 mb-3">{error}</p>
          <p className="text-xs text-slate-400">
            Verify that your Node.js backend server is running on port 5000.
          </p>
        </div>
      ) : filteredEvents.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title={searchQuery ? 'No matching competitions found' : 'No contests published yet'}
          description={
            searchQuery
              ? `No competitions match "${searchQuery}". Try a different keyword.`
              : 'Organizers have not published any contests yet. Check back soon!'
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => (
            <Card
              key={event._id}
              hoverEffect
              glow
              className="flex flex-col justify-between p-6 bg-slate-900/80 border-slate-800/80"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-indigo-950/70 text-indigo-300 border border-indigo-700/40">
                    Max Team: {event.maxTeamSize} Members
                  </span>
                  <Badge variant="open" dot size="sm">
                    Open
                  </Badge>
                </div>

                <h3 className="text-lg font-bold text-white mb-2 leading-snug">
                  {event.name}
                </h3>

                <p className="text-xs text-slate-400 mb-4 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-indigo-400" />
                  Organizer:{' '}
                  <strong className="text-slate-300">
                    {event.organizer?.name || 'Academic Faculty'}
                  </strong>
                </p>
              </div>

              <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-slate-500" />
                  {new Date(event.createdAt).toLocaleDateString()}
                </span>
                <Link to={`/events/${event._id}`}>
                  <Button variant="primary" size="sm" icon={ArrowRight}>
                    View Roster & Join
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Events;
