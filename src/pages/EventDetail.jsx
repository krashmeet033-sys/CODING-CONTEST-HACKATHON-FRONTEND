import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Users,
  Trophy,
  PlusCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Sparkles,
  Shield,
  Layers,
  Globe,
  MapPin,
  Tag,
  Award,
  ExternalLink,
  GitBranch,
  Flame,
  FileCode,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import Modal from '../components/ui/Modal';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import axiosClient, { isSafeHttpUrl } from '../api/axiosClient';

export const EventDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isStudent } = useAuth();

  const [activeTab, setActiveTab] = useState('squads');
  const [event, setEvent] = useState(null);
  const [teamsData, setTeamsData] = useState(null);
  const [leaderboardData, setLeaderboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [teamsLoading, setTeamsLoading] = useState(false);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [createTeamLoading, setCreateTeamLoading] = useState(false);
  const [createTeamError, setCreateTeamError] = useState('');

  const [joiningTeamId, setJoiningTeamId] = useState(null);

  const fetchEventDetails = useCallback(async () => {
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
  }, [id]);

  const fetchTeams = useCallback(async () => {
    try {
      setTeamsLoading(true);
      const res = await axiosClient.get(`/teams/event/${id}/available`);
      setTeamsData(res.data);
    } catch (err) {
      console.error('Error fetching teams:', err);
    } finally {
      setTeamsLoading(false);
    }
  }, [id]);

  const fetchLeaderboard = useCallback(async () => {
    try {
      setLeaderboardLoading(true);
      const res = await axiosClient.get(`/judging/leaderboard/${id}`);
      setLeaderboardData(res.data);
    } catch (err) {
      console.error('Error fetching leaderboard:', err);
    } finally {
      setLeaderboardLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchEventDetails();
    if (isAuthenticated) {
      fetchTeams();
    }
    fetchLeaderboard();
  }, [fetchEventDetails, fetchTeams, fetchLeaderboard, isAuthenticated]);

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

  const getFormatIcon = (format) => {
    switch (format) {
      case 'offline':
        return <MapPin className="w-3.5 h-3.5 text-emerald-400" />;
      case 'hybrid':
        return <Layers className="w-3.5 h-3.5 text-purple-400" />;
      default:
        return <Globe className="w-3.5 h-3.5 text-sky-400" />;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'live':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-950/80 text-rose-300 border border-rose-700/50">
            <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
            Competition Live
          </span>
        );
      case 'upcoming':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-950/80 text-amber-300 border border-amber-700/50">
            Upcoming
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-400 border border-slate-700">
            Concluded
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-950/80 text-emerald-300 border border-emerald-700/50">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Registration Open
          </span>
        );
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading contest details..." />;
  }

  if (error && !event) {
    return (
      <div className="max-w-xl mx-auto my-16 px-4 text-center space-y-4">
        <Alert type="error" title="Event Unavailable" message={error} />
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button variant="primary" icon={RefreshCw} onClick={fetchEventDetails}>
            Retry
          </Button>
          <Link to="/events">
            <Button variant="outline" icon={ArrowLeft}>
              Back to Contests
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const userTeamId = teamsData?.userTeamId;
  const teamsList = teamsData?.teams || [];
  const leaderboardList = leaderboardData?.leaderboard || [];
  const format = event?.format || 'online';
  const tracks = Array.isArray(event?.tracks) ? event.tracks : [];

  const isRegistrationClosed =
    event?.status === 'completed' ||
    (event?.registrationDeadline && new Date() > new Date(event.registrationDeadline));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <Link
        to="/events"
        className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to All Competitions</span>
      </Link>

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
      <Card glow className="p-6 sm:p-8 bg-slate-900/90 border-slate-800 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-4 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {getStatusBadge(event?.status)}
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-slate-950/80 text-slate-300 border border-slate-800 capitalize">
                {getFormatIcon(format)}
                {format} Format
              </span>
              {userTeamId && (
                <Badge variant="student" size="sm">
                  ✓ You are Enrolled
                </Badge>
              )}
              {isRegistrationClosed && (
                <Badge variant="danger" size="sm">
                  Registration Closed
                </Badge>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
              {event?.name}
            </h1>

            <div className="flex flex-wrap items-center gap-y-2 gap-x-5 text-xs text-slate-300">
              {event?.prizePool && (
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-950/40 border border-amber-800/40 text-amber-300 font-bold">
                  <Trophy className="w-4 h-4 text-amber-400" />
                  Prize Pool: {event.prizePool}
                </div>
              )}
              <span className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-indigo-400" />
                Max Team Size: <strong className="text-white">{event?.maxTeamSize} Coders</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-amber-400" />
                Organizer: <strong className="text-white">{event?.organizer?.name || 'Academic Faculty'}</strong>
              </span>
              {event?.registrationDeadline && (
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-rose-400" />
                  Deadline: <strong className="text-white">{new Date(event.registrationDeadline).toLocaleDateString()}</strong>
                </span>
              )}
            </div>

            {/* Schedule Timeline Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
                <span className="text-slate-400 block text-[11px] mb-0.5">Registration Closes</span>
                <span className="font-semibold text-slate-200">
                  {event?.registrationDeadline
                    ? new Date(event.registrationDeadline).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })
                    : 'Open'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
                <span className="text-slate-400 block text-[11px] mb-0.5">Hackathon Begins</span>
                <span className="font-semibold text-slate-200">
                  {event?.startDate
                    ? new Date(event.startDate).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })
                    : 'TBA'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
                <span className="text-slate-400 block text-[11px] mb-0.5">Final Submissions Due</span>
                <span className="font-semibold text-slate-200">
                  {event?.endDate
                    ? new Date(event.endDate).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })
                    : 'TBA'}
                </span>
              </div>
            </div>

            {tracks.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-indigo-400" />
                  Competition Tracks:
                </span>
                <div className="flex flex-wrap gap-2">
                  {tracks.map((track, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 rounded-lg text-xs font-medium bg-indigo-950/40 text-indigo-300 border border-indigo-800/40"
                    >
                      {track}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0 lg:w-64">
            {isAuthenticated && isStudent ? (
              <>
                <Button
                  variant="primary"
                  size="md"
                  icon={PlusCircle}
                  disabled={!!userTeamId || isRegistrationClosed}
                  onClick={() => {
                    setCreateTeamError('');
                    setNewTeamName('');
                    setIsCreateModalOpen(true);
                  }}
                  className="w-full shadow-lg shadow-indigo-600/20"
                >
                  {userTeamId
                    ? 'Already Enrolled'
                    : isRegistrationClosed
                    ? 'Registration Closed'
                    : 'Create New Squad'}
                </Button>

                {userTeamId && (
                  <Link to="/student/dashboard" className="w-full">
                    <Button variant="secondary" size="md" icon={FileCode} className="w-full">
                      Go to Student Dashboard
                    </Button>
                  </Link>
                )}
              </>
            ) : !isAuthenticated ? (
              <Link to="/login" className="w-full">
                <Button variant="primary" size="md" className="w-full">
                  Sign In to Register
                </Button>
              </Link>
            ) : null}
          </div>
        </div>

        {event?.themes && (
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              Theme & Problem Statement
            </span>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{event.themes}</p>
          </div>
        )}
      </Card>

      {/* Dual Tab Switcher */}
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-800 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('squads')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
            activeTab === 'squads'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Contest Squads & Roster</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-950/60 text-slate-300">
            {teamsList.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('leaderboard');
            fetchLeaderboard();
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
            activeTab === 'leaderboard'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
          }`}
        >
          <Trophy className="w-4 h-4 text-amber-400" />
          <span>Official Leaderboard</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-950/60 text-slate-300">
            {leaderboardList.length}
          </span>
        </button>
      </div>

      {/* TAB 1: SQUADS & REGISTRATION */}
      {activeTab === 'squads' && (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-indigo-400" />
                Active Squads & Available Spots
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Teams registered for this competition. Students may join any team with open capacity before the deadline.
              </p>
            </div>

            <Badge variant="neutral" size="sm">
              {teamsList.length} Squad{teamsList.length !== 1 ? 's' : ''} Formed
            </Badge>
          </div>

          {!isAuthenticated && (
            <div className="p-4 rounded-xl bg-indigo-950/40 border border-indigo-800/60 text-xs text-indigo-300 flex flex-wrap items-center justify-between gap-4">
              <span>Sign in as a student to form a team or join an open squad in this contest.</span>
              <Link to="/login" className="font-semibold underline shrink-0">
                Sign In Now →
              </Link>
            </div>
          )}

          {teamsLoading ? (
            <LoadingSpinner message="Loading squad roster..." />
          ) : teamsList.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No squads created yet"
              description="Be the first to step up! Create a team and invite fellow collegiate coders to join."
              actionText={
                isAuthenticated && isStudent && !userTeamId && !isRegistrationClosed
                  ? 'Create First Squad'
                  : undefined
              }
              onAction={
                isAuthenticated && isStudent && !userTeamId && !isRegistrationClosed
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
                const tId = team.id || team._id;
                const isUserInThisTeam = userTeamId === tId;
                const isFull = team.isFull || team.memberCount >= team.maxTeamSize;
                const percentFull = Math.min(
                  100,
                  Math.round((team.memberCount / team.maxTeamSize) * 100)
                );

                return (
                  <Card
                    key={tId}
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

                      <h3 className="text-lg font-bold text-white mb-2 leading-snug">{team.name}</h3>

                      <div className="space-y-1.5 my-4">
                        <div className="flex justify-between text-[11px] text-slate-400">
                          <span>
                            Capacity: {team.memberCount} / {team.maxTeamSize}
                          </span>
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
                      <span className="text-[10px] text-slate-500">Capacity Enforced</span>

                      {isAuthenticated && isStudent ? (
                        isUserInThisTeam ? (
                          <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4" /> Member
                          </span>
                        ) : (
                          <Button
                            variant="primary"
                            size="sm"
                            disabled={
                              isFull || !!userTeamId || isRegistrationClosed || joiningTeamId === tId
                            }
                            isLoading={joiningTeamId === tId}
                            onClick={() => handleJoinTeam(tId, team.name)}
                          >
                            {isFull
                              ? 'Full'
                              : isRegistrationClosed
                              ? 'Closed'
                              : userTeamId
                              ? 'In Other Team'
                              : 'Join Squad'}
                          </Button>
                        )
                      ) : !isAuthenticated ? (
                        <Link to="/login">
                          <Button variant="outline" size="sm">
                            Sign In
                          </Button>
                        </Link>
                      ) : null}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: LIVE LEADERBOARD */}
      {activeTab === 'leaderboard' && (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-400" />
                Evaluated Submissions & Rankings
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Official leaderboard scored across 4 criteria: Innovation, Technical Implementation, Design & UX, and Presentation.
              </p>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={fetchLeaderboard}
              isLoading={leaderboardLoading}
            >
              Refresh Scores
            </Button>
          </div>

          {leaderboardLoading ? (
            <LoadingSpinner message="Calculating official rankings..." />
          ) : leaderboardList.length === 0 ? (
            <EmptyState
              icon={Award}
              title="No Evaluated Projects Yet"
              description="Judging is either in progress or no projects have been evaluated by faculty organizers yet. Rankings will appear here live once scored."
            />
          ) : (
            <div className="space-y-4">
              {leaderboardList.map((entry) => {
                const isTop1 = entry.rank === 1;
                const isTop2 = entry.rank === 2;
                const isTop3 = entry.rank === 3;
                const breakdown = entry.criteriaAverages || entry.scores?.[0];

                return (
                  <Card
                    key={entry.submissionId}
                    glow={isTop1}
                    className={`p-6 border transition-all ${
                      isTop1
                        ? 'border-amber-500/60 bg-gradient-to-r from-amber-950/20 via-slate-900 to-slate-900'
                        : isTop2
                        ? 'border-slate-400/40 bg-gradient-to-r from-slate-800/20 via-slate-900 to-slate-900'
                        : isTop3
                        ? 'border-amber-800/40 bg-gradient-to-r from-amber-950/10 via-slate-900 to-slate-900'
                        : 'border-slate-800 bg-slate-900/80'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                      <div className="flex items-start gap-4">
                        <div
                          className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl shrink-0 ${
                            isTop1
                              ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/30'
                              : isTop2
                              ? 'bg-slate-300 text-slate-950'
                              : isTop3
                              ? 'bg-amber-700 text-white'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          #{entry.rank}
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-white">
                              {entry.team?.name || 'Competing Squad'}
                            </span>
                            <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-950/70 text-indigo-300 border border-indigo-700/40">
                              {entry.track}
                            </span>
                            {isTop1 && (
                              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                                <Flame className="w-3 h-3 text-amber-400" /> Current Leader
                              </span>
                            )}
                          </div>

                          <h3 className="text-lg font-bold text-indigo-300">{entry.title}</h3>

                          {entry.description && (
                            <p className="text-xs text-slate-400 max-w-2xl line-clamp-2">
                              {entry.description}
                            </p>
                          )}

                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            {isSafeHttpUrl(entry.githubUrl) && (
                              <a
                                href={entry.githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white transition-colors"
                              >
                                <GitBranch className="w-3.5 h-3.5" />
                                <span>Source Code</span>
                                <ExternalLink className="w-3 h-3 text-slate-500" />
                              </a>
                            )}
                            {isSafeHttpUrl(entry.demoUrl) && (
                              <a
                                href={entry.demoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
                              >
                                <Globe className="w-3.5 h-3.5" />
                                <span>Live Demo</span>
                                <ExternalLink className="w-3 h-3 text-indigo-400" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 self-start lg:self-auto shrink-0 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                        <div className="text-center sm:pr-4 sm:border-r border-slate-800">
                          <span className="block text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
                            Total Score
                          </span>
                          <span className="text-3xl font-black text-emerald-400">
                            {entry.finalScore}
                          </span>
                          <span className="text-xs text-slate-500 font-semibold"> / 100</span>
                        </div>

                        {breakdown && (
                          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                            <div>
                              <span className="text-slate-400">Innovation:</span>{' '}
                              <strong className="text-white">{breakdown.innovation}/25</strong>
                            </div>
                            <div>
                              <span className="text-slate-400">Technical:</span>{' '}
                              <strong className="text-white">{breakdown.technicalImplementation}/25</strong>
                            </div>
                            <div>
                              <span className="text-slate-400">Design & UX:</span>{' '}
                              <strong className="text-white">{breakdown.designAndUx}/25</strong>
                            </div>
                            <div>
                              <span className="text-slate-400">Presentation:</span>{' '}
                              <strong className="text-white">{breakdown.presentation}/25</strong>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {entry.scores && entry.scores[0]?.feedback && (
                      <div className="mt-4 pt-3 border-t border-slate-800/80 text-xs text-slate-300 italic flex items-start gap-2">
                        <span className="font-semibold text-amber-400 not-italic shrink-0">
                          Faculty Evaluation:
                        </span>
                        <span>&ldquo;{entry.scores[0].feedback}&rdquo;</span>
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Create Team Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title={`Assemble Squad for "${event?.name}"`}
        size="md"
      >
        <form onSubmit={handleCreateTeamSubmit} className="space-y-4">
          <p className="text-xs text-slate-400">
            You will be designated as the team creator and registered as Member #1. Maximum team size for this event is{' '}
            <strong>{event?.maxTeamSize} members</strong>.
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
            <label
              htmlFor="eventdetail-team-name"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Team / Squad Name
            </label>
            <input
              id="eventdetail-team-name"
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
