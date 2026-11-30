import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Calendar,
  PlusCircle,
  UserCheck,
  Trophy,
  ChevronDown,
  ChevronUp,
  Sparkles,
  CheckCircle2,
  ExternalLink,
  ShieldAlert,
  ArrowRight,
  Clock,
  Layers,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Alert from '../components/ui/Alert';
import Modal from '../components/ui/Modal';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import axiosClient from '../api/axiosClient';

export const StudentDashboard = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Expandable team browsing
  const [expandedEventId, setExpandedEventId] = useState(null);
  const [eventTeams, setEventTeams] = useState({});
  const [teamsLoading, setTeamsLoading] = useState({});

  // Create Team Modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [activeEventForTeam, setActiveEventForTeam] = useState(null);
  const [newTeamName, setNewTeamName] = useState('');
  const [createTeamLoading, setCreateTeamLoading] = useState(false);
  const [createTeamError, setCreateTeamError] = useState('');

  // Joining Team ID
  const [joiningTeamId, setJoiningTeamId] = useState(null);

  // Load all events
  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await axiosClient.get('/events');
      const fetchedEvents = res.data?.events || [];
      setEvents(fetchedEvents);

      // Pre-check registration status across events
      fetchedEvents.forEach((ev) => {
        fetchTeamsForEvent(ev._id);
      });
    } catch (err) {
      setError(err.message || 'Failed to fetch competitions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Fetch safe team list for an event
  const fetchTeamsForEvent = async (eventId) => {
    try {
      setTeamsLoading((prev) => ({ ...prev, [eventId]: true }));
      const res = await axiosClient.get(`/teams/event/${eventId}/available`);
      setEventTeams((prev) => ({
        ...prev,
        [eventId]: res.data,
      }));
    } catch (err) {
      console.error('Error fetching event teams:', err);
    } finally {
      setTeamsLoading((prev) => ({ ...prev, [eventId]: false }));
    }
  };

  const toggleEventExpansion = (eventId) => {
    if (expandedEventId === eventId) {
      setExpandedEventId(null);
    } else {
      setExpandedEventId(eventId);
      if (!eventTeams[eventId]) {
        fetchTeamsForEvent(eventId);
      }
    }
  };

  // Open Create Team Modal
  const handleOpenCreateModal = (event) => {
    setActiveEventForTeam(event);
    setNewTeamName('');
    setCreateTeamError('');
    setIsCreateModalOpen(true);
  };

  // Submit Create Team
  const handleCreateTeamSubmit = async (e) => {
    e.preventDefault();
    if (!newTeamName.trim() || !activeEventForTeam) {
      setCreateTeamError('Team name is required');
      return;
    }

    try {
      setCreateTeamLoading(true);
      setCreateTeamError('');
      await axiosClient.post('/teams', {
        name: newTeamName.trim(),
        event: activeEventForTeam._id,
      });

      setSuccessMsg(`Team "${newTeamName.trim()}" created successfully! You are registered as member #1.`);
      setIsCreateModalOpen(false);
      await fetchTeamsForEvent(activeEventForTeam._id);
    } catch (err) {
      setCreateTeamError(
        err.message || 'Failed to create team. You may already be registered in a team for this event.'
      );
    } finally {
      setCreateTeamLoading(false);
    }
  };

  // Join Existing Team
  const handleJoinTeam = async (teamId, eventId, teamName) => {
    try {
      setJoiningTeamId(teamId);
      setError('');
      await axiosClient.post(`/teams/${teamId}/join`);
      setSuccessMsg(`Congratulations! You have joined team "${teamName}".`);
      await fetchTeamsForEvent(eventId);
    } catch (err) {
      setError(
        err.message || 'Failed to join team. Maximum team capacity may have been reached.'
      );
    } finally {
      setJoiningTeamId(null);
    }
  };

  const enrolledEvents = events.filter((ev) => eventTeams[ev._id]?.userTeamId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Badge variant="student" dot size="sm">
              Student Portal
            </Badge>
            <span className="text-xs text-slate-400">Welcome, <strong className="text-slate-200">{user?.name}</strong></span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Student Contest Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Manage your contest enrollments, assemble squads, and participate in collegiate hackathons.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant="neutral" size="md">
            {events.length} Hackathon{events.length !== 1 ? 's' : ''} Listed
          </Badge>
        </div>
      </div>

      {/* Global Alerts */}
      {successMsg && (
        <Alert
          type="success"
          title="Success"
          message={successMsg}
          onClose={() => setSuccessMsg('')}
        />
      )}

      {error && (
        <Alert
          type="error"
          title="Notice"
          message={error}
          onClose={() => setError('')}
        />
      )}

      {/* Quick Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card className="p-5">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            My Enrolled Contests
          </div>
          <div className="text-3xl font-black text-indigo-400">
            {enrolledEvents.length}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Active team registrations</div>
        </Card>

        <Card className="p-5">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Available Contests
          </div>
          <div className="text-3xl font-black text-white">
            {events.length}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Open for participation</div>
        </Card>

        <Card className="p-5">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Team Rule Status
          </div>
          <div className="text-lg font-bold text-emerald-400">
            Compliant
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Max 1 team per competition</div>
        </Card>
      </div>

      {/* Main Events List */}
      {loading ? (
        <LoadingSpinner message="Querying hackathons and squads from backend..." />
      ) : events.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No hackathons published yet"
          description="Check back soon for new competitions from faculty organizers."
        />
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-400" />
              Available Competitions & Squad Rosters
            </h2>
          </div>

          <div className="space-y-4">
            {events.map((event) => {
              const isExpanded = expandedEventId === event._id;
              const teamsData = eventTeams[event._id];
              const isTeamsLoading = teamsLoading[event._id];
              const userTeamId = teamsData?.userTeamId;
              const teamsList = teamsData?.teams || [];

              return (
                <Card
                  key={event._id}
                  glow={isExpanded || !!userTeamId}
                  className={`p-6 transition-all duration-200 ${
                    userTeamId ? 'border-indigo-600/60 ring-1 ring-indigo-500/20' : 'border-slate-800'
                  }`}
                >
                  {/* Event Summary Row */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-bold text-white leading-snug">
                          {event.name}
                        </h3>
                        {userTeamId && (
                          <Badge variant="open" dot size="sm">
                            Enrolled
                          </Badge>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                          Max Team Size: <strong>{event.maxTeamSize}</strong>
                        </span>
                        <span>•</span>
                        <span>
                          Organizer: <strong className="text-slate-300">{event.organizer?.name || 'Prof. Jenkins'}</strong>
                        </span>
                        <span>•</span>
                        <span>
                          Created: {new Date(event.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
                      <Link to={`/events/${event._id}`}>
                        <Button variant="ghost" size="sm" icon={ExternalLink}>
                          Details
                        </Button>
                      </Link>

                      <Button
                        variant={isExpanded ? 'secondary' : 'outline'}
                        size="sm"
                        icon={isExpanded ? ChevronUp : ChevronDown}
                        onClick={() => toggleEventExpansion(event._id)}
                      >
                        {isExpanded ? 'Hide Squads' : 'Browse Squads'}
                      </Button>

                      <Button
                        variant="primary"
                        size="sm"
                        icon={PlusCircle}
                        disabled={!!userTeamId}
                        onClick={() => handleOpenCreateModal(event)}
                        title={userTeamId ? 'You already belong to a team for this event' : ''}
                      >
                        {userTeamId ? 'Enrolled' : 'Create Team'}
                      </Button>
                    </div>
                  </div>

                  {/* Expanded Teams Drawer */}
                  {isExpanded && (
                    <div className="mt-6 pt-6 border-t border-slate-800 space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                          <Users className="w-4 h-4 text-indigo-400" />
                          Squads in this Hackathon ({teamsList.length})
                        </h4>
                        {userTeamId && (
                          <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            You are enrolled on a squad
                          </span>
                        )}
                      </div>

                      {isTeamsLoading ? (
                        <LoadingSpinner size="sm" message="Loading squads..." />
                      ) : teamsList.length === 0 ? (
                        <div className="p-6 rounded-xl bg-slate-950/60 border border-dashed border-slate-800 text-center">
                          <p className="text-xs text-slate-300 font-medium mb-1">
                            No squads formed yet for this event!
                          </p>
                          <p className="text-[11px] text-slate-400 mb-3">
                            Step up as squad leader and form the first team.
                          </p>
                          {!userTeamId && (
                            <Button
                              variant="outline"
                              size="sm"
                              icon={PlusCircle}
                              onClick={() => handleOpenCreateModal(event)}
                            >
                              Create Team
                            </Button>
                          )}
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {teamsList.map((team) => {
                            const isUserInThisTeam = userTeamId === team.id || userTeamId === team._id;
                            const isFull = team.isFull || team.memberCount >= team.maxTeamSize;

                            return (
                              <div
                                key={team.id || team._id}
                                className={`p-4 rounded-xl border transition-all ${
                                  isUserInThisTeam
                                    ? 'bg-indigo-950/40 border-indigo-500/80 ring-1 ring-indigo-500/30'
                                    : 'bg-slate-950/60 border-slate-800/80'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1 mb-2">
                                  <span className="text-xs font-bold text-white truncate">
                                    {team.name}
                                  </span>
                                  {isUserInThisTeam ? (
                                    <Badge variant="student" size="sm" dot>
                                      Yours
                                    </Badge>
                                  ) : isFull ? (
                                    <Badge variant="danger" size="sm">
                                      Full
                                    </Badge>
                                  ) : (
                                    <Badge variant="open" size="sm">
                                      {team.availableCapacity} left
                                    </Badge>
                                  )}
                                </div>

                                <div className="text-[11px] text-slate-400 mb-3">
                                  Leader: <strong className="text-slate-200">{team.creatorName}</strong>
                                </div>

                                <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-xs">
                                  <span className="text-[10px] text-slate-400">
                                    {team.memberCount} / {team.maxTeamSize} Members
                                  </span>

                                  {isUserInThisTeam ? (
                                    <span className="text-emerald-400 text-xs font-semibold flex items-center gap-1">
                                      <CheckCircle2 className="w-3.5 h-3.5" /> Enrolled
                                    </span>
                                  ) : (
                                    <Button
                                      variant="primary"
                                      size="sm"
                                      disabled={isFull || !!userTeamId || joiningTeamId === team.id}
                                      isLoading={joiningTeamId === team.id}
                                      onClick={() => handleJoinTeam(team.id || team._id, event._id, team.name)}
                                    >
                                      {isFull ? 'Full' : userTeamId ? 'In Team' : 'Join'}
                                    </Button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Create Team Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title={`Assemble Squad for "${activeEventForTeam?.name}"`}
        size="md"
      >
        <form onSubmit={handleCreateTeamSubmit} className="space-y-4">
          <p className="text-xs text-slate-400 leading-relaxed">
            You will become the squad leader and Member #1. Maximum team size for this event is{' '}
            <strong className="text-slate-200">{activeEventForTeam?.maxTeamSize} members</strong>.
          </p>

          {createTeamError && (
            <Alert
              type="error"
              title="Team Creation Error"
              message={createTeamError}
              onClose={() => setCreateTeamError('')}
            />
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Squad / Team Name
            </label>
            <input
              type="text"
              required
              value={newTeamName}
              onChange={(e) => {
                setNewTeamName(e.target.value);
                if (createTeamError) setCreateTeamError('');
              }}
              placeholder="e.g. CodeForge 2026"
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => setIsCreateModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={createTeamLoading}
              icon={PlusCircle}
            >
              Confirm & Form Squad
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default StudentDashboard;
