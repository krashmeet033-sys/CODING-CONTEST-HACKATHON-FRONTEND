import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Calendar,
  PlusCircle,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  ExternalLink,
  Send,
  GitBranch,
  Globe,
  Award,
  FileCode,
  Edit,
  Tag,
  LogOut,
  Crown,
  UserCircle,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Alert from '../components/ui/Alert';
import Modal from '../components/ui/Modal';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import axiosClient, { isSafeHttpUrl } from '../api/axiosClient';

export const StudentDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('hackathons'); // 'hackathons' | 'squads' | 'submissions'

  const [events, setEvents] = useState([]);
  const [myTeams, setMyTeams] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submissionsLoading, setSubmissionsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [expandedEventId, setExpandedEventId] = useState(null);
  const [eventTeams, setEventTeams] = useState({});
  const [teamsLoading, setTeamsLoading] = useState({});

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [activeEventForTeam, setActiveEventForTeam] = useState(null);
  const [newTeamName, setNewTeamName] = useState('');
  const [createTeamLoading, setCreateTeamLoading] = useState(false);
  const [createTeamError, setCreateTeamError] = useState('');

  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [activeEventForSubmission, setActiveEventForSubmission] = useState(null);
  const [activeTeamIdForSubmission, setActiveTeamIdForSubmission] = useState('');
  const [submitForm, setSubmitForm] = useState({
    title: '',
    description: '',
    githubUrl: '',
    demoUrl: '',
    track: '',
  });
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const [isEditSubModalOpen, setIsEditSubModalOpen] = useState(false);
  const [editingSubId, setEditingSubId] = useState(null);
  const [editSubForm, setEditSubForm] = useState({
    title: '',
    description: '',
    githubUrl: '',
    demoUrl: '',
    track: '',
  });
  const [editSubLoading, setEditSubLoading] = useState(false);
  const [editSubError, setEditSubError] = useState('');

  const [joiningTeamId, setJoiningTeamId] = useState(null);
  const [leavingTeamId, setLeavingTeamId] = useState(null);

  const fetchTeamsForEvent = useCallback(async (eventId) => {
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
  }, []);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      setSubmissionsLoading(true);
      const [eventsRes, myTeamsRes, subsRes] = await Promise.all([
        axiosClient.get('/events'),
        axiosClient.get('/teams/my'),
        axiosClient.get('/submissions/my'),
      ]);
      setEvents(eventsRes.data?.events || []);
      setMyTeams(myTeamsRes.data?.teams || []);
      setSubmissions(subsRes.data?.submissions || []);
    } catch (err) {
      setError(err.data?.message || err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
      setSubmissionsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const toggleEventExpansion = (eventId) => {
    if (expandedEventId === eventId) {
      setExpandedEventId(null);
    } else {
      setExpandedEventId(eventId);
      fetchTeamsForEvent(eventId);
    }
  };

  const handleOpenCreateModal = (event) => {
    setActiveEventForTeam(event);
    setNewTeamName('');
    setCreateTeamError('');
    setIsCreateModalOpen(true);
  };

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

      setSuccessMsg(`Squad "${newTeamName.trim()}" created successfully! You are registered as member #1.`);
      setIsCreateModalOpen(false);
      await Promise.all([fetchDashboardData(), fetchTeamsForEvent(activeEventForTeam._id)]);
    } catch (err) {
      setCreateTeamError(
        err.data?.message || err.message || 'Failed to create team. You may already be registered in this event.'
      );
    } finally {
      setCreateTeamLoading(false);
    }
  };

  const handleJoinTeam = async (teamId, eventId, teamName) => {
    try {
      setJoiningTeamId(teamId);
      setError('');
      await axiosClient.post(`/teams/${teamId}/join`);
      setSuccessMsg(`Congratulations! You have joined team "${teamName}".`);
      await Promise.all([fetchDashboardData(), fetchTeamsForEvent(eventId)]);
    } catch (err) {
      setError(
        err.data?.message || err.message || 'Failed to join team. Maximum team capacity may have been reached.'
      );
    } finally {
      setJoiningTeamId(null);
    }
  };

  const handleLeaveTeam = async (teamId, teamName, eventId) => {
    try {
      setLeavingTeamId(teamId);
      setError('');
      const res = await axiosClient.delete(`/teams/${teamId}/leave`);
      setSuccessMsg(res.data?.message || `Left squad "${teamName}".`);
      await fetchDashboardData();
      if (eventId) await fetchTeamsForEvent(eventId);
    } catch (err) {
      setError(err.data?.message || err.message || 'Failed to leave squad.');
    } finally {
      setLeavingTeamId(null);
    }
  };

  const handleOpenSubmitModal = (event, userTeamId) => {
    setActiveEventForSubmission(event);
    setActiveTeamIdForSubmission(userTeamId);
    setSubmitForm({
      title: '',
      description: '',
      githubUrl: '',
      demoUrl: '',
      track: event.tracks?.[0] || 'General / Open Innovation',
    });
    setSubmitError('');
    setIsSubmitModalOpen(true);
  };

  const handleProjectSubmit = async (e) => {
    e.preventDefault();
    if (!submitForm.title.trim() || !submitForm.description.trim() || !submitForm.githubUrl.trim()) {
      setSubmitError('Title, description and GitHub URL are required.');
      return;
    }

    try {
      setSubmitLoading(true);
      setSubmitError('');
      await axiosClient.post('/submissions', {
        title: submitForm.title.trim(),
        description: submitForm.description.trim(),
        githubUrl: submitForm.githubUrl.trim(),
        demoUrl: submitForm.demoUrl.trim(),
        track: submitForm.track,
        team: activeTeamIdForSubmission,
        event: activeEventForSubmission._id,
      });

      setSuccessMsg(`Project "${submitForm.title.trim()}" submitted successfully!`);
      setIsSubmitModalOpen(false);
      await fetchDashboardData();
      setActiveTab('submissions');
    } catch (err) {
      setSubmitError(
        err.data?.message || err.message || 'Failed to submit project. Please verify inputs.'
      );
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleOpenEditSubModal = (sub) => {
    setEditingSubId(sub._id);
    setEditSubForm({
      title: sub.title,
      description: sub.description,
      githubUrl: sub.githubUrl,
      demoUrl: sub.demoUrl || '',
      track: sub.track,
    });
    setEditSubError('');
    setIsEditSubModalOpen(true);
  };

  const handleEditSubSubmit = async (e) => {
    e.preventDefault();
    try {
      setEditSubLoading(true);
      setEditSubError('');
      await axiosClient.put(`/submissions/${editingSubId}`, {
        title: editSubForm.title.trim(),
        description: editSubForm.description.trim(),
        githubUrl: editSubForm.githubUrl.trim(),
        demoUrl: editSubForm.demoUrl.trim(),
        track: editSubForm.track,
      });

      setSuccessMsg('Project submission updated successfully!');
      setIsEditSubModalOpen(false);
      await fetchDashboardData();
    } catch (err) {
      setEditSubError(
        err.data?.message || err.message || 'Failed to update submission.'
      );
    } finally {
      setEditSubLoading(false);
    }
  };

  // Map enrolled team by event ID from authoritative /teams/my
  const teamByEventId = {};
  myTeams.forEach((t) => {
    if (t.event?._id) {
      teamByEventId[t.event._id] = t;
    }
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Badge variant="student" dot size="sm">
              Student Workspace
            </Badge>
            <span className="text-xs text-slate-400">
              Welcome, <strong className="text-slate-200">{user?.name}</strong>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Student Hackathon Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Manage your contest enrollments, assemble squads, and submit hackathon deliverables.
          </p>
        </div>

        {/* Dashboard Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-xl self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('hackathons')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'hackathons'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Available Contests ({events.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('squads')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'squads'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            My Squads ({myTeams.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('submissions')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'submissions'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Submissions ({submissions.length})
          </button>
        </div>
      </div>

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
        >
          <div className="mt-2">
            <Button variant="outline" size="sm" icon={RefreshCw} onClick={fetchDashboardData}>
              Retry
            </Button>
          </div>
        </Alert>
      )}

      {/* Quick Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 bg-slate-900/80 border-slate-800">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Enrolled Squads
          </div>
          <div className="text-2xl font-black text-indigo-400">{myTeams.length}</div>
          <div className="text-[10px] text-slate-500 mt-1">Active registrations</div>
        </Card>

        <Card className="p-4 bg-slate-900/80 border-slate-800">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Submissions
          </div>
          <div className="text-2xl font-black text-violet-400">{submissions.length}</div>
          <div className="text-[10px] text-slate-500 mt-1">Submitted for judging</div>
        </Card>

        <Card className="p-4 bg-slate-900/80 border-slate-800">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Published Contests
          </div>
          <div className="text-2xl font-black text-white">{events.length}</div>
          <div className="text-[10px] text-slate-500 mt-1">Total platform events</div>
        </Card>

        <Card className="p-4 bg-slate-900/80 border-slate-800">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Evaluated Projects
          </div>
          <div className="text-2xl font-black text-emerald-400">
            {submissions.filter((s) => s.status === 'evaluated').length}
          </div>
          <div className="text-[10px] text-slate-500 mt-1">With judge scores</div>
        </Card>
      </div>

      {/* TAB 1: AVAILABLE CONTESTS */}
      {activeTab === 'hackathons' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-400" />
              Available Hackathons & Squad Browser
            </h2>
          </div>

          {loading ? (
            <LoadingSpinner message="Querying hackathons from backend..." />
          ) : events.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title="No hackathons published yet"
              description="Check back soon for new competitions from faculty organizers."
            />
          ) : (
            <div className="space-y-4">
              {events.map((event) => {
                const isExpanded = expandedEventId === event._id;
                const teamsData = eventTeams[event._id];
                const isTeamsLoading = teamsLoading[event._id];
                const enrolledSquad = teamByEventId[event._id];
                const userTeamId = enrolledSquad?._id || teamsData?.userTeamId;
                const teamsList = teamsData?.teams || [];

                const existingSub = submissions.find(
                  (s) => s.event?._id === event._id || s.event === event._id
                );

                const isRegistrationClosed =
                  event.status === 'completed' ||
                  (event.registrationDeadline && new Date() > new Date(event.registrationDeadline));
                const isSubmissionClosed =
                  event.status === 'completed' ||
                  (event.endDate && new Date() > new Date(event.endDate));

                return (
                  <Card
                    key={event._id}
                    glow={isExpanded || !!userTeamId}
                    className={`p-6 transition-all duration-200 bg-slate-900/80 ${
                      userTeamId ? 'border-indigo-600/60 ring-1 ring-indigo-500/20' : 'border-slate-800'
                    }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold text-white leading-snug">{event.name}</h3>
                          <Badge variant="neutral" size="sm" className="capitalize">
                            {event.format || 'Online'}
                          </Badge>
                          <Badge variant="open" dot size="sm" className="capitalize">
                            {event.status || 'Open'}
                          </Badge>
                          {enrolledSquad && (
                            <Badge variant="student" size="sm">
                              ✓ Squad: {enrolledSquad.name}
                            </Badge>
                          )}
                          {existingSub && (
                            <Badge variant="info" size="sm">
                              ✓ Project Submitted
                            </Badge>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                            Prize Pool: <strong className="text-emerald-400">{event.prizePool || '$5,000'}</strong>
                          </span>
                          <span>Max Team: <strong>{event.maxTeamSize}</strong></span>
                          <span>
                            Deadline:{' '}
                            <strong>
                              {event.registrationDeadline
                                ? new Date(event.registrationDeadline).toLocaleDateString()
                                : 'Open'}
                            </strong>
                          </span>
                          <span>
                            Organizer: <strong className="text-slate-300">{event.organizer?.name || 'Faculty'}</strong>
                          </span>
                        </div>

                        {event.tracks && event.tracks.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            <span className="text-[10px] uppercase font-semibold text-slate-500">
                              Tracks:
                            </span>
                            {event.tracks.map((track, tIdx) => (
                              <span
                                key={tIdx}
                                className="px-2 py-0.5 rounded-md bg-slate-800/80 text-slate-300 border border-slate-700/60 text-[10px]"
                              >
                                {track}
                              </span>
                            ))}
                          </div>
                        )}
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

                        {!userTeamId && (
                          <Button
                            variant="primary"
                            size="sm"
                            icon={PlusCircle}
                            disabled={isRegistrationClosed}
                            onClick={() => handleOpenCreateModal(event)}
                          >
                            {isRegistrationClosed ? 'Closed' : 'Create Squad'}
                          </Button>
                        )}

                        {userTeamId && !existingSub && !isSubmissionClosed && (
                          <Button
                            variant="primary"
                            size="sm"
                            icon={Send}
                            onClick={() => handleOpenSubmitModal(event, userTeamId)}
                            className="shadow-md shadow-indigo-600/20"
                          >
                            Submit Project
                          </Button>
                        )}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-6 pt-6 border-t border-slate-800 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                            <Users className="w-4 h-4 text-indigo-400" />
                            Squads in this Competition ({teamsList.length})
                          </h4>
                          {userTeamId && (
                            <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Enrolled in {enrolledSquad?.name || 'Squad'}
                            </span>
                          )}
                        </div>

                        {isTeamsLoading ? (
                          <LoadingSpinner size="sm" message="Loading squads..." />
                        ) : teamsList.length === 0 ? (
                          <div className="p-6 rounded-xl bg-slate-950/60 border border-dashed border-slate-800 text-center">
                            <p className="text-xs text-slate-300 font-medium mb-1">
                              No squads formed yet for this hackathon!
                            </p>
                            <p className="text-[11px] text-slate-400 mb-3">
                              Step up as squad leader and form the first team.
                            </p>
                            {!userTeamId && !isRegistrationClosed && (
                              <Button
                                variant="outline"
                                size="sm"
                                icon={PlusCircle}
                                onClick={() => handleOpenCreateModal(event)}
                              >
                                Create Squad
                              </Button>
                            )}
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {teamsList.map((team) => {
                              const tId = team.id || team._id;
                              const isUserInThisTeam = userTeamId === tId;
                              const isFull = team.isFull || team.memberCount >= team.maxTeamSize;

                              return (
                                <div
                                  key={tId}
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
                                        Your Squad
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
                                        disabled={
                                          isFull ||
                                          !!userTeamId ||
                                          isRegistrationClosed ||
                                          joiningTeamId === tId
                                        }
                                        isLoading={joiningTeamId === tId}
                                        onClick={() => handleJoinTeam(tId, event._id, team.name)}
                                      >
                                        {isFull
                                          ? 'Full'
                                          : isRegistrationClosed
                                          ? 'Closed'
                                          : userTeamId
                                          ? 'In Team'
                                          : 'Join'}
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
          )}
        </div>
      )}

      {/* TAB 2: MY SQUADS & TEAMMATES */}
      {activeTab === 'squads' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-400" />
              My Registered Competitions & Squads ({myTeams.length})
            </h2>
          </div>

          {loading ? (
            <LoadingSpinner message="Loading your registered squads..." />
          ) : myTeams.length === 0 ? (
            <EmptyState
              icon={Users}
              title="You have not joined any squads yet"
              description="Browse open competitions to create a new squad or join an existing team."
              actionText="Browse Competitions"
              onAction={() => setActiveTab('hackathons')}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {myTeams.map((squad) => (
                <Card key={squad._id} glow className="p-6 bg-slate-900/80 border-slate-800 space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="text-lg font-bold text-white">{squad.name}</h3>
                        {squad.isLeader && (
                          <Badge variant="organizer" size="sm">
                            <Crown className="w-3 h-3 mr-1" /> Leader
                          </Badge>
                        )}
                      </div>
                      <Link
                        to={`/events/${squad.event._id}`}
                        className="text-xs text-indigo-400 hover:underline font-medium"
                      >
                        {squad.event.name}
                      </Link>
                    </div>

                    <Badge variant="student" size="sm">
                      {squad.memberCount} / {squad.maxTeamSize} Members
                    </Badge>
                  </div>

                  <div className="space-y-2">
                    <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                      Squad Roster
                    </div>
                    <div className="space-y-1.5">
                      {squad.members.map((member) => (
                        <div
                          key={member.id}
                          className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-950/70 border border-slate-800 text-xs"
                        >
                          <span className="flex items-center gap-2 text-slate-200 font-medium">
                            <UserCircle className="w-4 h-4 text-indigo-400" />
                            {member.name}
                          </span>
                          <span className="text-[10px] uppercase tracking-wider text-slate-400">
                            {member.name === squad.leaderName ? 'Leader' : 'Member'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {squad.hasSubmission ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={FileCode}
                          onClick={() => setActiveTab('submissions')}
                        >
                          View Submission
                        </Button>
                      ) : (
                        <Button
                          variant="primary"
                          size="sm"
                          icon={Send}
                          onClick={() => handleOpenSubmitModal(squad.event, squad._id)}
                        >
                          Submit Project
                        </Button>
                      )}
                    </div>

                    {!squad.hasSubmission && (
                      <Button
                        variant="outline"
                        size="sm"
                        icon={LogOut}
                        isLoading={leavingTeamId === squad._id}
                        onClick={() => handleLeaveTeam(squad._id, squad.name, squad.event._id)}
                      >
                        Leave Squad
                      </Button>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: MY PROJECT SUBMISSIONS */}
      {activeTab === 'submissions' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <FileCode className="w-5 h-5 text-indigo-400" />
              My Project Submissions & Evaluation Feedback ({submissions.length})
            </h2>
          </div>

          {submissionsLoading ? (
            <LoadingSpinner message="Querying project submissions from backend..." />
          ) : submissions.length === 0 ? (
            <EmptyState
              icon={FileCode}
              title="No project submissions yet"
              description="Enroll in a hackathon, form or join a squad, and click 'Submit Project' before the deadline."
              actionText="Browse Competitions"
              onAction={() => setActiveTab('hackathons')}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {submissions.map((sub) => {
                const isEvaluated = sub.status === 'evaluated' && sub.score;

                return (
                  <Card
                    key={sub._id}
                    glow={isEvaluated}
                    className="p-6 bg-slate-900/80 border-slate-800 flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-semibold text-slate-400">
                          {sub.event?.name} • Squad:{' '}
                          <strong className="text-slate-200">{sub.team?.name}</strong>
                        </span>
                        <Badge
                          variant={
                            sub.status === 'evaluated'
                              ? 'open'
                              : sub.status === 'under_review'
                              ? 'organizer'
                              : 'info'
                          }
                          size="sm"
                          className="capitalize"
                        >
                          {sub.status.replace('_', ' ')}
                        </Badge>
                      </div>

                      <h3 className="text-lg font-bold text-white mb-2 leading-snug">{sub.title}</h3>

                      <p className="text-xs text-slate-300 leading-relaxed mb-3 line-clamp-3">
                        {sub.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 mb-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-950/70 border border-indigo-700/50 text-[11px] text-indigo-300">
                          <Tag className="w-3 h-3" /> Track: {sub.track}
                        </span>

                        {isSafeHttpUrl(sub.githubUrl) && (
                          <a
                            href={sub.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-200 transition-colors"
                          >
                            <GitBranch className="w-3 h-3" /> GitHub Repo
                          </a>
                        )}

                        {isSafeHttpUrl(sub.demoUrl) && (
                          <a
                            href={sub.demoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-200 transition-colors"
                          >
                            <Globe className="w-3 h-3" /> Live Demo
                          </a>
                        )}
                      </div>

                      {isEvaluated && (
                        <div className="p-4 rounded-xl bg-slate-950/80 border border-emerald-800/50 space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                              <Award className="w-4 h-4" /> Judge Evaluation:
                            </span>
                            <span className="text-base font-black text-emerald-300">
                              {sub.score.totalScore} / 100 pts
                            </span>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-[10px]">
                            <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
                              <span className="text-slate-400 block">Innovation</span>
                              <strong className="text-white">{sub.score.innovation}/25</strong>
                            </div>
                            <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
                              <span className="text-slate-400 block">Technical</span>
                              <strong className="text-white">{sub.score.technicalImplementation}/25</strong>
                            </div>
                            <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
                              <span className="text-slate-400 block">Design/UX</span>
                              <strong className="text-white">{sub.score.designAndUx}/25</strong>
                            </div>
                            <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
                              <span className="text-slate-400 block">Presentation</span>
                              <strong className="text-white">{sub.score.presentation}/25</strong>
                            </div>
                          </div>

                          {sub.score.feedback && (
                            <div className="text-[11px] text-slate-300 italic pt-1 border-t border-slate-800/80">
                              &ldquo;{sub.score.feedback}&rdquo;
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                      <span>Submitted: {new Date(sub.createdAt).toLocaleDateString()}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        icon={Edit}
                        onClick={() => handleOpenEditSubModal(sub)}
                      >
                        Edit Submission
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* CREATE TEAM MODAL */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title={`Assemble Squad for "${activeEventForTeam?.name}"`}
        size="md"
      >
        <form onSubmit={handleCreateTeamSubmit} className="space-y-4">
          <p className="text-xs text-slate-400 leading-relaxed">
            You will become the squad leader and Member #1. Maximum squad size for this event is{' '}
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
            <label
              htmlFor="student-team-name"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Squad / Team Name
            </label>
            <input
              id="student-team-name"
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

      {/* PROJECT SUBMISSION MODAL */}
      <Modal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        title={`Submit Project — "${activeEventForSubmission?.name}"`}
        size="lg"
      >
        <form onSubmit={handleProjectSubmit} className="space-y-4">
          <p className="text-xs text-slate-400 leading-relaxed">
            Submit your squad&apos;s project deliverables for evaluation. Once submitted, organizers will review and score your project.
          </p>

          {submitError && (
            <Alert
              type="error"
              title="Submission Error"
              message={submitError}
              onClose={() => setSubmitError('')}
            />
          )}

          <div>
            <label
              htmlFor="sub-title"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Project Title
            </label>
            <input
              id="sub-title"
              type="text"
              required
              value={submitForm.title}
              onChange={(e) => setSubmitForm({ ...submitForm, title: e.target.value })}
              placeholder="e.g. Agentic Health Shield"
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="sub-track"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Competition Track
            </label>
            <select
              id="sub-track"
              value={submitForm.track}
              onChange={(e) => setSubmitForm({ ...submitForm, track: e.target.value })}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
            >
              {(activeEventForSubmission?.tracks || ['General / Open Innovation']).map((tr, idx) => (
                <option key={idx} value={tr}>
                  {tr}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="sub-github"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
            >
              GitHub Repository URL
            </label>
            <input
              id="sub-github"
              type="url"
              required
              value={submitForm.githubUrl}
              onChange={(e) => setSubmitForm({ ...submitForm, githubUrl: e.target.value })}
              placeholder="https://github.com/username/project"
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="sub-demo"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Live Demo / Presentation URL (Optional)
            </label>
            <input
              id="sub-demo"
              type="url"
              value={submitForm.demoUrl}
              onChange={(e) => setSubmitForm({ ...submitForm, demoUrl: e.target.value })}
              placeholder="https://my-app.vercel.app"
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="sub-desc"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Project Description & Architecture Overview
            </label>
            <textarea
              id="sub-desc"
              required
              rows={4}
              value={submitForm.description}
              onChange={(e) => setSubmitForm({ ...submitForm, description: e.target.value })}
              placeholder="Describe the problem, technical stack, architecture, and key innovations..."
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => setIsSubmitModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={submitLoading}
              icon={Send}
            >
              Submit Project Deliverables
            </Button>
          </div>
        </form>
      </Modal>

      {/* EDIT SUBMISSION MODAL */}
      <Modal
        isOpen={isEditSubModalOpen}
        onClose={() => setIsEditSubModalOpen(false)}
        title="Edit Project Submission"
        size="lg"
      >
        <form onSubmit={handleEditSubSubmit} className="space-y-4">
          {editSubError && (
            <Alert
              type="error"
              title="Update Error"
              message={editSubError}
              onClose={() => setEditSubError('')}
            />
          )}

          <div>
            <label
              htmlFor="edit-sub-title"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Project Title
            </label>
            <input
              id="edit-sub-title"
              type="text"
              required
              value={editSubForm.title}
              onChange={(e) => setEditSubForm({ ...editSubForm, title: e.target.value })}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="edit-sub-track"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Competition Track
            </label>
            <input
              id="edit-sub-track"
              type="text"
              required
              value={editSubForm.track}
              onChange={(e) => setEditSubForm({ ...editSubForm, track: e.target.value })}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="edit-sub-github"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
            >
              GitHub Repository URL
            </label>
            <input
              id="edit-sub-github"
              type="url"
              required
              value={editSubForm.githubUrl}
              onChange={(e) => setEditSubForm({ ...editSubForm, githubUrl: e.target.value })}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="edit-sub-demo"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Live Demo / Presentation URL
            </label>
            <input
              id="edit-sub-demo"
              type="url"
              value={editSubForm.demoUrl}
              onChange={(e) => setEditSubForm({ ...editSubForm, demoUrl: e.target.value })}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="edit-sub-desc"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Project Description
            </label>
            <textarea
              id="edit-sub-desc"
              required
              rows={4}
              value={editSubForm.description}
              onChange={(e) => setEditSubForm({ ...editSubForm, description: e.target.value })}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => setIsEditSubModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={editSubLoading}
            >
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default StudentDashboard;
