import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Users,
  Trophy,
  Search,
  ArrowRight,
  SlidersHorizontal,
  Clock,
  Shield,
  Globe,
  MapPin,
  Layers,
  Tag,
  Filter,
  RotateCcw,
  RefreshCw,
  AlertTriangle,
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
  const [isDbDown, setIsDbDown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFormat, setSelectedFormat] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      setIsDbDown(false);
      const res = await axiosClient.get('/events');
      setEvents(res.data?.events || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch competitions from backend');
      setIsDbDown(Boolean(err.isDbUnavailable || err.status === 503));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedFormat('all');
    setSelectedStatus('all');
    setSortBy('newest');
  };

  const filteredEvents = events
    .filter((e) => {
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        e.name?.toLowerCase().includes(query) ||
        (e.organizer?.name && e.organizer.name.toLowerCase().includes(query)) ||
        (Array.isArray(e.tracks) && e.tracks.some((t) => t.toLowerCase().includes(query))) ||
        (e.themes && e.themes.toLowerCase().includes(query));

      const matchesFormat = selectedFormat === 'all' || e.format === selectedFormat;
      const eventStatus = e.status || 'open';
      const matchesStatus = selectedStatus === 'all' || eventStatus === selectedStatus;

      return matchesSearch && matchesFormat && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === 'size-desc') return (b.maxTeamSize || 0) - (a.maxTeamSize || 0);
      if (sortBy === 'size-asc') return (a.maxTeamSize || 0) - (b.maxTeamSize || 0);
      if (sortBy === 'deadline') {
        return new Date(a.registrationDeadline || 0) - new Date(b.registrationDeadline || 0);
      }
      return 0;
    });

  const getFormatIcon = (format) => {
    switch (format) {
      case 'offline':
        return <MapPin className="w-3 h-3 text-emerald-400" />;
      case 'hybrid':
        return <Layers className="w-3 h-3 text-purple-400" />;
      default:
        return <Globe className="w-3 h-3 text-sky-400" />;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'live':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-950/80 text-rose-300 border border-rose-700/50">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
            Live Now
          </span>
        );
      case 'upcoming':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-950/80 text-amber-300 border border-amber-700/50">
            Upcoming
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-800 text-slate-400 border border-slate-700">
            Completed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-950/80 text-emerald-300 border border-emerald-700/50">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Registration Open
          </span>
        );
    }
  };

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
              Official Hackathon Directory
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Contests & Hackathons
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Browse published competitions, evaluate tracks & prize pools, and register your squad.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          <Badge variant="open" dot size="md">
            {events.length} Total Event{events.length !== 1 ? 's' : ''}
          </Badge>
        </div>
      </div>

      {/* Search & Multi-Filter Control Bar */}
      <div className="space-y-4 bg-slate-900/60 p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <label htmlFor="event-search" className="sr-only">
              Search contests
            </label>
            <input
              id="event-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by contest title, faculty organizer, track, or theme..."
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors shadow-inner"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <SlidersHorizontal className="w-4 h-4 text-slate-400 shrink-0" />
            <label htmlFor="event-sort" className="text-xs text-slate-400 whitespace-nowrap">
              Sort:
            </label>
            <select
              id="event-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="newest">Recently Published</option>
              <option value="oldest">Earliest Published</option>
              <option value="deadline">Upcoming Deadline</option>
              <option value="size-desc">Team Size: Large to Small</option>
              <option value="size-asc">Team Size: Small to Large</option>
            </select>
          </div>
        </div>

        {/* Filter Badges & Toggle Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800/80 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-400 font-medium flex items-center gap-1 mr-1">
              <Filter className="w-3.5 h-3.5 text-indigo-400" />
              Format:
            </span>
            {['all', 'online', 'offline', 'hybrid'].map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setSelectedFormat(fmt)}
                className={`px-3 py-1 rounded-lg capitalize font-medium transition-all cursor-pointer ${
                  selectedFormat === fmt
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-950/80 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {fmt === 'all' ? 'All Formats' : fmt}
              </button>
            ))}

            <span className="text-slate-600 mx-1 hidden sm:inline">|</span>

            <span className="text-slate-400 font-medium mr-1">Status:</span>
            {['all', 'open', 'live', 'upcoming', 'completed'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setSelectedStatus(st)}
                className={`px-3 py-1 rounded-lg capitalize font-medium transition-all cursor-pointer ${
                  selectedStatus === st
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-950/80 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {st === 'all' ? 'All Statuses' : st === 'open' ? 'Open' : st}
              </button>
            ))}
          </div>

          {(searchQuery || selectedFormat !== 'all' || selectedStatus !== 'all' || sortBy !== 'newest') && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-slate-400 hover:text-rose-400 transition-colors ml-auto cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <LoadingSpinner message="Querying live contests from backend..." />
      ) : error ? (
        <div className="p-6 rounded-2xl bg-amber-950/30 border border-amber-800/60 text-center max-w-xl mx-auto space-y-3">
          <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto" />
          <p className="text-amber-300 font-semibold">
            {isDbDown ? 'Database Connection Unavailable' : 'Unable to Load Competitions'}
          </p>
          <p className="text-xs text-amber-100/90 leading-relaxed">{error}</p>
          <div className="pt-1">
            <Button variant="outline" size="sm" icon={RefreshCw} onClick={fetchEvents}>
              Retry Connection
            </Button>
          </div>
        </div>
      ) : filteredEvents.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title={
            searchQuery || selectedFormat !== 'all' || selectedStatus !== 'all'
              ? 'No matching competitions found'
              : 'No contests published yet'
          }
          description={
            searchQuery || selectedFormat !== 'all' || selectedStatus !== 'all'
              ? 'Try adjusting your search criteria or resetting filters.'
              : 'Organizers have not published any contests yet. Check back soon!'
          }
          actionText={
            searchQuery || selectedFormat !== 'all' || selectedStatus !== 'all'
              ? 'Reset All Filters'
              : undefined
          }
          onAction={resetFilters}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => {
            const format = event.format || 'online';
            const status = event.status || 'open';
            const tracks = Array.isArray(event.tracks) ? event.tracks : [];

            return (
              <Card
                key={event._id}
                hoverEffect
                glow
                className="flex flex-col justify-between p-6 bg-slate-900/80 border-slate-800/80"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-950/80 text-slate-300 border border-slate-800 capitalize">
                      {getFormatIcon(format)}
                      {format}
                    </span>
                    {getStatusBadge(status)}
                  </div>

                  <h3 className="text-lg font-bold text-white mb-2 leading-snug">
                    {event.name}
                  </h3>

                  {event.prizePool && (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-950/40 border border-amber-800/40 text-amber-300 text-xs font-semibold mb-3">
                      <Trophy className="w-3.5 h-3.5 text-amber-400" />
                      Prize Pool: {event.prizePool}
                    </div>
                  )}

                  <p className="text-xs text-slate-400 mb-3 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-indigo-400" />
                    Organizer:{' '}
                    <strong className="text-slate-300">
                      {event.organizer?.name || 'Academic Faculty'}
                    </strong>
                  </p>

                  {tracks.length > 0 && (
                    <div className="space-y-1.5 mb-4">
                      <div className="flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                        <Tag className="w-3 h-3 text-indigo-400" />
                        Tracks:
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {tracks.slice(0, 3).map((track, i) => (
                          <span
                            key={i}
                            className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800/90 text-slate-300 border border-slate-700/60 truncate max-w-[150px]"
                          >
                            {track}
                          </span>
                        ))}
                        {tracks.length > 3 && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-800 text-slate-400 border border-slate-700">
                            +{tracks.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-800/80 space-y-3">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      Max Team: <strong className="text-slate-200">{event.maxTeamSize}</strong>
                    </span>

                    {event.registrationDeadline && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-amber-400" />
                        Closes: {new Date(event.registrationDeadline).toLocaleDateString()}
                      </span>
                    )}
                  </div>

                  <Link to={`/events/${event._id}`} className="block">
                    <Button variant="primary" size="sm" icon={ArrowRight} className="w-full">
                      View Details & Squads
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Events;
