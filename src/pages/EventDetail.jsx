import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Users,
  Trophy,
  PlusCircle,
  UserCheck,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import Modal from '../components/ui/Modal';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import axiosClient from '../api/axiosClient';

export const EventDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isStudent } = useAuth();

  const [event, setEvent] = useState(null);
  const [teamsData, setTeamsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [teamsLoading, setTeamsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Create Team Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [createTeamLoading, setCreateTeamLoading] = useState(false);
  const [createTeamError, setCreateTeamError] = useState('');

  // Joining Team ID
  const [joiningTeamId, setJoiningTeamId] = useState(null);

  // Load Event Details
  const fetchEventDetails = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await axiosClient.get(`/events/${id}`);
      setEvent(res.data?.event);
    } catch (err) {
      setError(err.message || 'Failed to fetch event details');
    } finally {
      setLoading(false);
    }
  };

  // Load Teams (using student-safe endpoint)
  const fetchTeams = async () => {
    try {
      setTeamsLoading(true);
      const res = await axiosClient.get(`/teams/event/${id}/available`);
      setTeamsData(res.data);
    } catch (err) {
      // If guest or error, silently handle
      console.error('Error fetching teams:', err);
    } finally {
      setTeamsLoading(false);
    }
  };

  useEffect(() => {
    fetchEventDetails();
    if (isAuthenticated) {
      fetchTeams();
    }
  }, [id, isAuthenticated]);

  // Create Team Submission
  const handleCreateTeamSubmit = async (e) => {
    e.preventDefault();
    if (!newTeamName.trim()) {
      setCreateTeamError('Team name is required');
      return;
    }

    try {
      setCreateTeamLoading(true);
      setCreateTeamError('');
      await axiosClient.post('/teams', {
        name: newTeamName.trim(),
        event: id,
      });

      setSuccessMsg(`Team "${newTeamName.trim()}" created successfully! You are registered as member #1.`);
      setIsCreateModalOpen(false);
      setNewTeamName('');
      await fetchTeams();
    } catch (err) {
      setCreateTeamError(
        err.message || 'Failed to create team. You may already be registered in a team for this event.'
      );
    } finally {
      setCreateTeamLoading(false);
    }
  };

  // Join Existing Team
  const handleJoinTeam = async (teamId, teamName) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      setJoiningTeamId(teamId);
      setError('');
      await axiosClient.post(`/teams/${teamId}/join`);
      setSuccessMsg(`You have successfully joined team "${teamName}".`);
      await fetchTeams();
    } catch (err) {
      setError(
        err.message || 'Failed to join team. Maximum capacity may have been reached.'
      );
    } finally {
      setJoiningTeamId(null);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading contest details..." />;
  }

  if (error && !event) {
    return (
      <div className="max-w-xl mx-auto my-16 px-4 text-center">
        <Alert type="error" title="Event Not Found" message={error} />
        <Link to="/events" className="mt-4 inline-block">
          <Button variant="outline" icon={ArrowLeft}>
            Back to Events
          </Button>
        </Link>
      </div>
    );
  }

  const userTeamId = teamsData?.userTeamId;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Back button */}
      <Link to="/events" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to All Competitions</span>
      </Link>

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

      {/* Event Banner Card */}
      <Card glow className="mb-10 p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Badge variant="open" dot size="sm">
                Active Contest
              </Badge>
              <span className="text-xs text-slate-400">
                Created: {new Date(event?.createdAt).toLocaleDateString()}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              {event?.name}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 border border-slate-700">
                <Users className="w-4 h-4 text-indigo-400" />
                <span>Max Team Size: <strong>{event?.maxTeamSize} Members</strong></span>
              </div>

              <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 border border-slate-700">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>Organizer: <strong>{event?.organizer?.name || 'Academic Faculty'}</strong></span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            {isAuthenticated && isStudent ? (
              <Button
                variant="primary"
                size="md"
                icon={PlusCircle}
                disabled={!!userTeamId}
                onClick={() => {
                  setCreateTeamError('');
                  setIsCreateModalOpen(true);
                }}
              >
                {userTeamId ? 'Already in a Team' : 'Create Team for this Event'}
              </Button>
            ) : !isAuthenticated ? (
              <Link to="/login">
                <Button variant="primary" size="md">
                  Sign In to Join / Create Team
                </Button>
              </Link>
            ) : null}
          </div>
        </div>
      </Card>

      {/* Teams Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-400" />
              Registered Teams & Squads
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Browse available teams with open slots or view your squad
            </p>
          </div>

          {userTeamId && (
            <Badge variant="open" dot size="md">
              You are Enrolled
            </Badge>
          )}
        </div>

        {!isAuthenticated ? (
          <div className="p-8 rounded-2xl bg-slate-900/60 border border-dashed border-slate-800 text-center">
            <Users className="w-10 h-10 text-slate-500 mx-auto mb-3" />
            <h3 className="text-base font-bold text-white mb-1">
              Sign In to View and Join Teams
            </h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4">
              Authenticated students can browse open teams, inspect live capacity, and form squads.
            </p>
            <Link to="/login">
              <Button variant="primary" size="sm">
                Sign In to Participate
              </Button>
            </Link>
          </div>
        ) : teamsLoading ? (
          <LoadingSpinner message="Fetching squads..." />
        ) : !teamsData || teamsData.teams.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No teams registered yet"
            description="Be the first student to form a team for this competition!"
            actionText="Create First Team"
            onAction={() => setIsCreateModalOpen(true)}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {teamsData.teams.map((team) => {
              const isUserInThisTeam = userTeamId === team.id;
              const isTeamFull = team.isFull;

              return (
                <Card
                  key={team.id}
                  hoverEffect
                  className={`flex flex-col justify-between ${
                    isUserInThisTeam
                      ? 'border-indigo-500/70 bg-indigo-950/20 ring-1 ring-indigo-500/30'
                      : ''
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="text-base font-bold text-white truncate max-w-[170px]">
                        {team.name}
                      </h3>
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
                          {team.availableCapacity} Slot{team.availableCapacity !== 1 ? 's' : ''} Open
                        </Badge>
                      )}
                    </div>

                    <div className="text-xs text-slate-400 mb-4">
                      Team Creator:{' '}
                      <strong className="text-slate-300 font-medium">
                        {team.creatorName}
                      </strong>
                    </div>

                    {/* Capacity Bar */}
                    <div className="space-y-1 mb-6">
                      <div className="flex justify-between text-[11px] text-slate-400">
                        <span>Team Roster</span>
                        <span>
                          {team.memberCount} / {team.maxTeamSize} Members
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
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
                  </div>

                  {/* Action Button */}
                  <div>
                    {isUserInThisTeam ? (
                      <div className="w-full py-2 px-3 rounded-xl bg-indigo-950/70 border border-indigo-700/50 text-center text-xs font-semibold text-indigo-300 flex items-center justify-center gap-1.5">
                        <UserCheck className="w-4 h-4" />
                        <span>You are on this Team</span>
                      </div>
                    ) : (
                      <Button
                        variant={isTeamFull ? 'outline' : 'primary'}
                        size="sm"
                        className="w-full"
                        disabled={isTeamFull || !!userTeamId}
                        isLoading={joiningTeamId === team.id}
                        onClick={() => handleJoinTeam(team.id, team.name)}
                      >
                        {isTeamFull
                          ? 'Team Full'
                          : userTeamId
                          ? 'Already in a Team'
                          : 'Join Squad'}
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal: Create Team */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title={`Create Team for ${event?.name || 'Event'}`}
      >
        <form onSubmit={handleCreateTeamSubmit} className="space-y-4">
          <p className="text-xs text-slate-400 leading-relaxed">
            As creator, you will automatically be registered as <strong>Member #1</strong>.
            The maximum team limit for this event is <strong>{event?.maxTeamSize}</strong> members.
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
              placeholder="e.g. AlgoWarriors, DevDynasty"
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

export default EventDetail;
