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
  Shield,
  AlertCircle,
  Layers,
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
      setError(err.message || 'Failed to fetch contest details');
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
            Back to Contests
          </Button>
        </Link>
      </div>
    );
  }

  const userTeamId = teamsData?.userTeamId;
  const teamsList = teamsData?.teams || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Back button */}
      <Link to="/events" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to All Competitions</span>
      </Link>

      {/* Global Alerts */}
      {successMsg && (
        <Alert
          type="success"
          title="Action Completed"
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

      {/* Contest Overview Hero Banner */}
      <Card glow className="p-6 sm:p-8 bg-slate-900/90 border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="open" dot size="sm">
                Registration Active
              </Badge>
              <Badge variant="neutral" size="sm">
                Case Study 161
              </Badge>
              {userTeamId && (
                <Badge variant="student" size="sm">
                  ✓ You are Enrolled
                </Badge>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
              {event?.name}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-indigo-400" />
                Max Team Size: <strong className="text-slate-200">{event?.maxTeamSize} Members</strong>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-amber-400" />
                Organizer: <strong className="text-slate-200">{event?.organizer?.name || 'Prof. Jenkins'}</strong>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                Published: <strong className="text-slate-200">{new Date(event?.createdAt).toLocaleDateString()}</strong>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isAuthenticated && isStudent ? (
              <Button
                variant="primary"
                size="md"
                icon={PlusCircle}
                disabled={!!userTeamId}
                onClick={() => {
                  setCreateTeamError('');
                  setNewTeamName('');
                  setIsCreateModalOpen(true);
                }}
                className="shadow-lg shadow-indigo-600/20"
              >
                {userTeamId ? 'Already Enrolled' : 'Create New Team'}
              </Button>
            ) : !isAuthenticated ? (
              <Link to="/login">
                <Button variant="primary" size="md">
                  Sign In to Join Contest
                </Button>
              </Link>
            ) : null}
          </div>
        </div>
      </Card>

      {/* Roster & Squads Section */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-400" />
              Contest Squads & Available Spots
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Teams registered for this competition. Students may join any team with open capacity.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Badge variant="neutral" size="sm">
              {teamsList.length} Squad{teamsList.length !== 1 ? 's' : ''} Formed
            </Badge>
          </div>
        </div>

        {/* Not Signed In Notice */}
        {!isAuthenticated && (
          <div className="p-4 rounded-xl bg-indigo-950/40 border border-indigo-800/60 text-xs text-indigo-300 flex items-center justify-between gap-4">
            <span>Sign in as a student to form a team or join an open squad in this contest.</span>
            <Link to="/login" className="font-semibold underline shrink-0">
              Sign In Now →
            </Link>
          </div>
        )}

        {/* Squad Cards Grid */}
        {teamsLoading ? (
          <LoadingSpinner message="Loading squad roster..." />
        ) : teamsList.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No squads created yet"
            description="Be the first to step up! Create a team and invite fellow collegiate coders to join."
            actionText={isAuthenticated && isStudent && !userTeamId ? 'Create First Squad' : undefined}
            onAction={
              isAuthenticated && isStudent && !userTeamId
                ? () => {
                    setCreateTeamError('');
                    setNewTeamName('');
                    setIsCreateModalOpen(true);
                  }
                : undefined
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {teamsList.map((team) => {
              const isUserInThisTeam = userTeamId === team.id || userTeamId === team._id;
              const isFull = team.isFull || team.memberCount >= team.maxTeamSize;
              const percentFull = Math.min(100, Math.round((team.memberCount / team.maxTeamSize) * 100));

              return (
                <Card
                  key={team.id || team._id}
                  hoverEffect
                  glow={isUserInThisTeam}
                  className={`p-6 flex flex-col justify-between ${
                    isUserInThisTeam ? 'border-indigo-500/80 ring-1 ring-indigo-500/40' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-semibold text-slate-300 truncate">
                        Leader: <strong className="text-white">{team.creatorName}</strong>
                      </span>
                      {isUserInThisTeam ? (
                        <Badge variant="student" size="sm" dot>
                          Your Team
                        </Badge>
                      ) : isFull ? (
                        <Badge variant="danger" size="sm">
                          Team Full
                        </Badge>
                      ) : (
                        <Badge variant="open" size="sm" dot>
                          {team.availableCapacity} Spot{team.availableCapacity !== 1 ? 's' : ''} Left
                        </Badge>
                      )}
                    </div>

                    <h3 className="text-lg font-bold text-white mb-2 leading-snug">
                      {team.name}
                    </h3>

                    {/* Capacity Progress Bar */}
                    <div className="space-y-1.5 my-4">
                      <div className="flex justify-between text-[11px] text-slate-400">
                        <span>Capacity: {team.memberCount} / {team.maxTeamSize}</span>
                        <span>{percentFull}%</span>
                      </div>
                      <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 rounded-full ${
                            isFull
                              ? 'bg-rose-500'
                              : percentFull > 60
                              ? 'bg-amber-500'
                              : 'bg-indigo-500'
                          }`}
                          style={{ width: `${percentFull}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                    <span className="text-[10px] text-slate-500">
                      Safe Roster Guard
                    </span>

                    {isAuthenticated && isStudent ? (
                      isUserInThisTeam ? (
                        <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" /> Member
                        </span>
                      ) : (
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={isFull || !!userTeamId || joiningTeamId === team.id}
                          isLoading={joiningTeamId === team.id}
                          onClick={() => handleJoinTeam(team.id || team._id, team.name)}
                        >
                          {isFull ? 'Full' : userTeamId ? 'In Other Team' : 'Join Squad'}
                        </Button>
                      )
                    ) : (
                      <Link to="/login">
                        <Button variant="outline" size="sm">
                          Sign In
                        </Button>
                      </Link>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Create Team Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title={`Assemble Squad for "${event?.name}"`}
        size="md"
      >
        <form onSubmit={handleCreateTeamSubmit} className="space-y-4">
          <p className="text-xs text-slate-400">
            You will be designated as the team creator and registered as Member #1. Maximum team size for this event is <strong>{event?.maxTeamSize} members</strong>.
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
              Team / Squad Name
            </label>
            <input
              type="text"
              required
              value={newTeamName}
              onChange={(e) => {
                setNewTeamName(e.target.value);
                if (createTeamError) setCreateTeamError('');
              }}
              placeholder="e.g. ByteForce 2026"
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

export default EventDetail;
