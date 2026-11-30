import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Users, Trophy, ExternalLink, Sparkles, Search, ArrowRight } from 'lucide-react';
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

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await axiosClient.get('/events');
        setEvents(res.data?.events || []);
      } catch (err) {
        setError(err.message || 'Failed to fetch events from backend');
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const filteredEvents = events.filter((e) =>
    e.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Calendar className="w-5 h-5 text-indigo-400" />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Coding Contests & Hackathons
            </h1>
          </div>
          <p className="text-sm text-slate-400">
            Browse published competitions, inspect team limits, and assemble your squad
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant="open" dot size="md">
            {events.length} Active Contest{events.length !== 1 ? 's' : ''}
          </Badge>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative mb-8 max-w-md">
        <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by contest or hackathon name..."
          className="w-full bg-slate-900/80 border border-slate-800 rounded-xl px-10 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
        />
      </div>

      {/* Main Content Area */}
      {loading ? (
        <LoadingSpinner message="Loading live competitions from backend..." />
      ) : error ? (
        <div className="p-6 rounded-2xl bg-amber-950/30 border border-amber-800/60 text-center max-w-lg mx-auto">
          <p className="text-amber-300 font-medium mb-1">Backend Notice</p>
          <p className="text-xs text-amber-200/80 mb-3">{error}</p>
          <p className="text-xs text-slate-400">
            Ensure your Node.js backend server is running on port 5000.
          </p>
        </div>
      ) : filteredEvents.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title={searchQuery ? 'No matching contests found' : 'No contests published yet'}
          description={
            searchQuery
              ? `No competitions match "${searchQuery}". Try a different search term.`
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
              className="flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-indigo-950/70 text-indigo-300 border border-indigo-700/40">
                    Max Team: {event.maxTeamSize} Members
                  </span>
                  <span className="text-xs text-slate-400">
                    {new Date(event.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white mb-2 leading-snug">
                  {event.name}
                </h3>

                <p className="text-xs text-slate-400 mb-4">
                  Organizer:{' '}
                  <strong className="text-slate-300">
                    {event.organizer?.name || 'Academic Faculty'}
                  </strong>
                </p>
              </div>

              <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                <Badge variant="open" size="sm">
                  Registration Open
                </Badge>
                <Link to={`/events/${event._id}`}>
                  <Button variant="outline" size="sm" icon={ArrowRight}>
                    View Details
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
