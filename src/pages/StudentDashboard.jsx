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
      setEvents(res.data?.events || []);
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="student" dot>
              Student Portal
            </Badge>
            <span className="text-xs text-slate-400">Welcome, <strong>{user?.name}</strong></span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Student Contest Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage your contest registrations, assemble teams, and join active squads
          </p>
        </div>

        <div className="flex items-center gap-2">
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
          className="mb-6"
        />
      )}

      {error && (
        <Alert
          type="error"
          title="Notice"
          message={error}
          onClose={() => setError('')}
          className="mb-6"
        />
      )}

      {/* Main Events List */}
      {loading ? (
        <LoadingSpinner message="Loading hackathons and team data..." />
      ) : events.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No hackathons published yet"
          description="Check back soon for new competitions from organizers."
        />
      ) : (
        <div className="space-y-6">
          {events.map((event) => {
            const isExpanded = expandedEventId === event._id;
            const teamsData = eventTeams[event._id];
            const isTeamsLoading = teamsLoading[event._id];
            const userTeamId = teamsData?.userTeamId;

            return (
              <Card
                key={event._id}
                glow={isExpanded}
                className="transition-all duration-300"
              >
                {/* Event Summary Row */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-bold text-white leading-snug">
                        {event.name}
                      </h2>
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
                        Organizer:{' '}
                        <strong className="text-slate-300">
                          {event.organizer?.name || 'Academic Organizer'}
                        </strong>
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
                        Full Details
                      </Button>
                    </Link>

                    <Button
                      variant={isExpanded ? 'secondary' : 'outline'}
                      size="sm"
                      icon={isExpanded ? ChevronUp : ChevronDown}
                      onClick={() => toggleEventExpansion(event._id)}
                    >
                      {isExpanded ? 'Hide Teams' : 'Browse Teams'}
                    </Button>

                    <Button
                      variant="primary"
                      size="sm"
                      icon={PlusCircle}
                      disabled={!!userTeamId}
                      onClick={() => handleOpenCreateModal(event)}
                      title={userTeamId ? 'You are already in a team for this event' : ''}
                    >
                      Create Team
                    </Button>
                  </div>
                </div>

                {/* Expanded Teams Drawer */}
                {isExpanded && (
                  <div className="mt-6 pt-6 border-t border-slate-800">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                        <Users className="w-4 h-4 text-indigo-400" />
                        Available Teams in this Hackathon
                      </h3>
                      {userTeamId && (
                        <span className="text-xs text-emerald-400 font-medium flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          You are registered on a squad
                        </span>
                      )}
                    </div>

                    {isTeamsLoading ? (
                      <LoadingSpinner size="sm" message="Loading squads..." />
                    ) : !teamsData || teamsData.teams.length === 0 ? (
                      <div className="p-8 rounded-xl bg-slate-950/60 border border-dashed border-slate-800 text-center">
                        <p className="text-sm text-slate-300 font-medium mb-1">
                          No teams formed yet for this event!
                        </p>
                        <p className="text-xs text-slate-400 mb-4">
                          Be the team leader and create the first squad.
                        </p>
                        <Button
                          variant="primary"
                          size="sm"
                          icon={PlusCircle}
                          onClick={() => handleOpenCreateModal(event)}
                        >
                          Create Team #1
                        </Button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {teamsData.teams.map((team) => {
                          const isUserInThisTeam = userTeamId === team.id;
                          const isTeamFull = team.isFull;

                          return (
                            <div
                              key={team.id}
                              className={`p-4 rounded-xl border transition-all ${
                                isUserInThisTeam
                                  ? 'bg-indigo-950/40 border-indigo-500/60 ring-1 ring-indigo-500/30'
                                  : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2 mb-2">
                                <h4 className="text-sm font-bold text-white truncate max-w-[150px]">
                                  {team.name}
                                </h4>
                                {isUserInThisTeam ? (
                                  <Badge variant="open" dot size="sm">
                                    Your Team
                                  </Badge>
                                ) : isTeamFull ? (
                                  <Badge variant="full" size="sm">
                                    Full
                                  </Badge>
                                ) : (
                                  <Badge variant="info" size="sm">
                                    {team.availableCapacity} Slot{team.availableCapacity !== 1 ? 's' : ''} Left
                                  </Badge>
                                )}
                              </div>

                              <div className="text-xs text-slate-400 mb-3">
                                Creator: <span className="text-slate-300 font-medium">{team.creatorName}</span>
                              </div>

                              {/* Capacity Bar */}
                              <div className="space-y-1 mb-4">
                                <div className="flex justify-between text-[11px] text-slate-400">
                                  <span>Roster Capacity</span>
                                  <span>
                                    {team.memberCount} / {team.maxTeamSize}
                                  </span>
                                </div>
                                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                  <div
                                    className={`h-full transition-all duration-300 ${
                                      isTeamFull
                                        ? 'bg-rose-500'
                                        : 'bg-gradient-to-r from-indigo-500 to-emerald-400'
                                    }`}
                                    style={{
                                      width: `${Math.min(
                                        100,
                                        (team.memberCount / team.maxTeamSize) * 100
                                      )}%`,
                                    }}
                                  />
                                </div>
                              </div>

                              {/* Action Button */}
                              {isUserInThisTeam ? (
                                <div className="w-full py-1.5 px-3 rounded-lg bg-indigo-900/40 border border-indigo-700/40 text-center text-xs font-semibold text-indigo-300 flex items-center justify-center gap-1.5">
                                  <UserCheck className="w-4 h-4" />
                                  <span>Registered Member</span>
                                </div>
                              ) : (
                                <Button
                                  variant={isTeamFull ? 'outline' : 'primary'}
                                  size="sm"
                                  className="w-full text-xs"
                                  disabled={isTeamFull || !!userTeamId}
                                  isLoading={joiningTeamId === team.id}
                                  onClick={() =>
                                    handleJoinTeam(team.id, event._id, team.name)
                                  }
                                >
                                  {isTeamFull
                                    ? 'Team Full'
                                    : userTeamId
                                    ? 'Already in a Team'
                                    : 'Join Team'}
                                </Button>
                              )}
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
      )}

      {/* Modal: Create Team */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title={`Create Team for ${activeEventForTeam?.name || 'Event'}`}
      >
        <form onSubmit={handleCreateTeamSubmit} className="space-y-4">
          <p className="text-xs text-slate-400 leading-relaxed">
            As creator, you will automatically be registered as <strong>Member #1</strong>.
            The maximum team limit for this competition is <strong>{activeEventForTeam?.maxTeamSize}</strong> members.
          </p>

          {createTeamError && (
            <Alert
              type="error"
              message={createTeamError}
              onClose={() => setCreateTeamError('')}
            />
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Team Name
            </label>
            <input
              type="text"
              required
              autoFocus
              value={newTeamName}
              onChange={(e) => setNewTeamName(e.target.value)}
              placeholder="e.g. Code Ninjas, ByteBusters"
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <Button
              variant="outline"
              size="md"
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="md"
              type="submit"
              isLoading={createTeamLoading}
              icon={PlusCircle}
            >
              Create Team & Join
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default StudentDashboard;
