import React, { useState, useEffect, useCallback } from 'react';
import {
  CalendarPlus,
  Users,
  Edit,
  Trash2,
  Calendar,
  Mail,
  User,
  Eye,
  Award,
  FileCode,
  GitBranch,
  Globe,
  Sliders,
  TrendingUp,
  Tag,
  UserMinus,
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

const toDateInputValue = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
};

export const OrganizerDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('events'); // 'events' | 'submissions' | 'leaderboard'

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [selectedEventId, setSelectedEventId] = useState('');
  const [eventSubmissions, setEventSubmissions] = useState([]);
  const [submissionsLoading, setSubmissionsLoading] = useState(false);

  const [leaderboardData, setLeaderboardData] = useState([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: '',
    maxTeamSize: 4,
    format: 'online',
    prizePool: '$10,000',
    tracks: 'AI / Machine Learning, Web3 & Blockchain, Cloud Native, Open Innovation',
    themes: 'Build scalable, impactful software solutions.',
    status: 'open',
    registrationDeadline: '',
    startDate: '',
    endDate: '',
  });
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState('');

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editEventId, setEditEventId] = useState(null);
  const [editForm, setEditForm] = useState({
    name: '',
    maxTeamSize: 4,
    format: 'online',
    prizePool: '$10,000',
    tracks: '',
    themes: '',
    status: 'open',
    registrationDeadline: '',
    startDate: '',
    endDate: '',
  });
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteEventTarget, setDeleteEventTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [isRosterModalOpen, setIsRosterModalOpen] = useState(false);
  const [activeEventRoster, setActiveEventRoster] = useState(null);
  const [rosterData, setRosterData] = useState(null);
  const [rosterLoading, setRosterLoading] = useState(false);
  const [rosterError, setRosterError] = useState('');
  const [removingMemberKey, setRemovingMemberKey] = useState('');

  const [isScoreModalOpen, setIsScoreModalOpen] = useState(false);
  const [scoringSub, setScoringSub] = useState(null);
  const [scoreForm, setScoreForm] = useState({
    innovation: 20,
    technicalImplementation: 20,
    designAndUx: 20,
    presentation: 20,
    feedback: '',
  });
  const [scoreLoading, setScoreLoading] = useState(false);
  const [scoreError, setScoreError] = useState('');

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await axiosClient.get('/events/my');
      const fetched = res.data?.events || [];
      setEvents(fetched);
      if (fetched.length > 0) {
        setSelectedEventId((prev) =>
          prev && fetched.some((e) => e._id === prev) ? prev : fetched[0]._id
        );
      } else {
        setSelectedEventId('');
      }
    } catch (err) {
      setError(err.data?.message || err.message || 'Failed to fetch organizer competitions');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchEventSubmissions = useCallback(async (eventId) => {
    if (!eventId) return;
    try {
      setSubmissionsLoading(true);
      const res = await axiosClient.get(`/submissions/event/${eventId}`);
      setEventSubmissions(res.data?.submissions || []);
    } catch (err) {
      console.error('Error fetching event submissions:', err);
      setEventSubmissions([]);
    } finally {
      setSubmissionsLoading(false);
    }
  }, []);

  const fetchLeaderboard = useCallback(async (eventId) => {
    if (!eventId) return;
    try {
      setLeaderboardLoading(true);
      const res = await axiosClient.get(`/judging/leaderboard/${eventId}`);
      setLeaderboardData(res.data?.leaderboard || []);
    } catch (err) {
      console.error('Error fetching leaderboard:', err);
      setLeaderboardData([]);
    } finally {
      setLeaderboardLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  useEffect(() => {
    if (selectedEventId) {
      if (activeTab === 'submissions') fetchEventSubmissions(selectedEventId);
      if (activeTab === 'leaderboard') fetchLeaderboard(selectedEventId);
    }
  }, [selectedEventId, activeTab, fetchEventSubmissions, fetchLeaderboard]);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!createForm.name.trim() || !createForm.maxTeamSize) {
      setCreateError('Contest name and max team size are required');
      return;
    }

    const teamSize = parseInt(createForm.maxTeamSize, 10);
    if (isNaN(teamSize) || teamSize < 1 || teamSize > 20) {
      setCreateError('Maximum squad size must be an integer between 1 and 20');
      return;
    }

    try {
      setCreateLoading(true);
      setCreateError('');
      await axiosClient.post('/events', {
        name: createForm.name.trim(),
        maxTeamSize: teamSize,
        format: createForm.format,
        prizePool: createForm.prizePool.trim(),
        tracks: createForm.tracks,
        themes: createForm.themes.trim(),
        status: createForm.status,
        registrationDeadline: createForm.registrationDeadline || undefined,
        startDate: createForm.startDate || undefined,
        endDate: createForm.endDate || undefined,
      });

      setSuccessMsg(`Hackathon "${createForm.name.trim()}" published successfully!`);
      setIsCreateModalOpen(false);
      await fetchEvents();
    } catch (err) {
      setCreateError(err.data?.message || err.message || 'Failed to create contest');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleOpenEdit = (event) => {
    setEditEventId(event._id);
    setEditForm({
      name: event.name,
      maxTeamSize: event.maxTeamSize,
      format: event.format || 'online',
      prizePool: event.prizePool || '$10,000',
      tracks: Array.isArray(event.tracks) ? event.tracks.join(', ') : '',
      themes: event.themes || '',
      status: event.status || 'open',
      registrationDeadline: toDateInputValue(event.registrationDeadline),
      startDate: toDateInputValue(event.startDate),
      endDate: toDateInputValue(event.endDate),
    });
    setEditError('');
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const teamSize = parseInt(editForm.maxTeamSize, 10);
    if (isNaN(teamSize) || teamSize < 1 || teamSize > 20) {
      setEditError('Maximum squad size must be an integer between 1 and 20');
      return;
    }

    try {
      setEditLoading(true);
      setEditError('');
      await axiosClient.put(`/events/${editEventId}`, {
        name: editForm.name.trim(),
        maxTeamSize: teamSize,
        format: editForm.format,
        prizePool: editForm.prizePool.trim(),
        tracks: editForm.tracks,
        themes: editForm.themes.trim(),
        status: editForm.status,
        registrationDeadline: editForm.registrationDeadline || undefined,
        startDate: editForm.startDate || undefined,
        endDate: editForm.endDate || undefined,
      });

      setSuccessMsg('Hackathon parameters updated successfully!');
      setIsEditModalOpen(false);
      await fetchEvents();
    } catch (err) {
      setEditError(err.data?.message || err.message || 'Failed to update contest');
    } finally {
      setEditLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteEventTarget) return;
    try {
      setDeleteLoading(true);
      await axiosClient.delete(`/events/${deleteEventTarget._id}`);
      setSuccessMsg(`Contest "${deleteEventTarget.name}" deleted successfully.`);
      setIsDeleteModalOpen(false);
      setDeleteEventTarget(null);
      await fetchEvents();
    } catch (err) {
      setError(err.data?.message || err.message || 'Failed to delete contest');
    } finally {
      setDeleteLoading(false);
    }
  };

  const loadRosterForEvent = async (event) => {
    setRosterLoading(true);
    setRosterError('');
    try {
      const res = await axiosClient.get(`/teams/event/${event._id}`);
      setRosterData(res.data);
    } catch (err) {
      setRosterError(err.data?.message || err.message || 'Failed to load team roster');
    } finally {
      setRosterLoading(false);
    }
  };

  const handleOpenRoster = async (event) => {
    setActiveEventRoster(event);
    setRosterData(null);
    setIsRosterModalOpen(true);
    await loadRosterForEvent(event);
  };

  const handleRemoveParticipant = async (teamId, studentId, studentName) => {
    const key = `${teamId}:${studentId}`;
    try {
      setRemovingMemberKey(key);
      setRosterError('');
      await axiosClient.delete(`/teams/${teamId}/members/${studentId}`);
      setSuccessMsg(`Removed ${studentName} from squad.`);
      await loadRosterForEvent(activeEventRoster);
    } catch (err) {
      setRosterError(err.data?.message || err.message || 'Failed to remove participant.');
    } finally {
      setRemovingMemberKey('');
    }
  };

  const handleOpenScoreModal = (sub) => {
    setScoringSub(sub);
    setScoreForm({
      innovation: sub.score?.innovation ?? 20,
      technicalImplementation: sub.score?.technicalImplementation ?? 20,
      designAndUx: sub.score?.designAndUx ?? 20,
      presentation: sub.score?.presentation ?? 20,
      feedback: sub.score?.feedback || '',
    });
    setScoreError('');
    setIsScoreModalOpen(true);
  };

  const handleScoreSubmit = async (e) => {
    e.preventDefault();
    try {
      setScoreLoading(true);
      setScoreError('');
      await axiosClient.post('/judging/score', {
        submissionId: scoringSub._id,
        innovation: Number(scoreForm.innovation),
        technicalImplementation: Number(scoreForm.technicalImplementation),
        designAndUx: Number(scoreForm.designAndUx),
        presentation: Number(scoreForm.presentation),
        feedback: scoreForm.feedback.trim(),
      });

      setSuccessMsg(`Evaluation saved for project "${scoringSub.title}"!`);
      setIsScoreModalOpen(false);
      await fetchEventSubmissions(selectedEventId);
    } catch (err) {
      setScoreError(err.data?.message || err.message || 'Failed to save score.');
    } finally {
      setScoreLoading(false);
    }
  };

  const calculatedTotal =
    Number(scoreForm.innovation || 0) +
    Number(scoreForm.technicalImplementation || 0) +
    Number(scoreForm.designAndUx || 0) +
    Number(scoreForm.presentation || 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Badge variant="organizer" dot size="sm">
              Faculty Organizer Portal
            </Badge>
            <span className="text-xs text-slate-400">
              Signed in as <strong className="text-slate-200">{user?.name}</strong>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            CodeArena Contest Governance
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Publish hackathons, inspect rosters, review submissions, and evaluate projects.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('events')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'events'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              My Hackathons ({events.length})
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
              Submissions
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('leaderboard')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'leaderboard'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Leaderboard
            </button>
          </div>

          <Button
            variant="primary"
            size="md"
            icon={CalendarPlus}
            onClick={() => {
              setCreateError('');
              setIsCreateModalOpen(true);
            }}
            className="shadow-md shadow-indigo-600/20"
          >
            New Hackathon
          </Button>
        </div>
      </div>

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
        >
          <div className="mt-2">
            <Button variant="outline" size="sm" icon={RefreshCw} onClick={fetchEvents}>
              Retry
            </Button>
          </div>
        </Alert>
      )}

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 bg-slate-900/80 border-slate-800">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Managed Contests
          </div>
          <div className="text-2xl font-black text-white">{events.length}</div>
          <div className="text-[10px] text-indigo-400 mt-1">Owned competitions</div>
        </Card>

        <Card className="p-4 bg-slate-900/80 border-slate-800">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Authority Level
          </div>
          <div className="text-xl font-bold text-amber-300 capitalize">{user?.role}</div>
          <div className="text-[10px] text-slate-500 mt-1">Event CRUD & Judging</div>
        </Card>

        <Card className="p-4 bg-slate-900/80 border-slate-800">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Judging Rubric
          </div>
          <div className="text-xl font-bold text-emerald-400">4 Criteria</div>
          <div className="text-[10px] text-slate-500 mt-1">Innovation, Tech, UX, Pitch</div>
        </Card>

        <Card className="p-4 bg-slate-900/80 border-slate-800">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Score Scale
          </div>
          <div className="text-2xl font-black text-violet-400">100 Pts</div>
          <div className="text-[10px] text-slate-500 mt-1">25 pts per criterion</div>
        </Card>
      </div>

      {/* TAB 1: HACKATHONS LIST & CRUD */}
      {activeTab === 'events' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-400" />
              Manage Your Competitions & Squad Rosters ({events.length})
            </h2>
          </div>

          {loading ? (
            <LoadingSpinner message="Querying organizer contest catalog..." />
          ) : events.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title="No hackathons published by your account yet"
              description="Create your first hackathon or coding contest to allow collegiate students to form squads and submit projects."
              actionText="Publish First Hackathon"
              onAction={() => setIsCreateModalOpen(true)}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {events.map((event) => (
                <Card
                  key={event._id}
                  hoverEffect
                  className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 bg-slate-900/80 border-slate-800"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-white leading-snug">{event.name}</h3>
                      <Badge variant="neutral" size="sm" className="capitalize">
                        {event.format || 'Online'}
                      </Badge>
                      <Badge variant="open" dot size="sm" className="capitalize">
                        {event.status || 'Open'}
                      </Badge>
                      <Badge variant="info" size="sm">
                        Max Team: {event.maxTeamSize}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                      <span className="text-emerald-400 font-semibold">
                        Prize: {event.prizePool || '$5,000'}
                      </span>
                      <span>
                        Reg Deadline:{' '}
                        <strong>
                          {event.registrationDeadline
                            ? new Date(event.registrationDeadline).toLocaleDateString()
                            : 'N/A'}
                        </strong>
                      </span>
                      <span>
                        Submissions End:{' '}
                        <strong>
                          {event.endDate ? new Date(event.endDate).toLocaleDateString() : 'N/A'}
                        </strong>
                      </span>
                    </div>

                    {event.tracks && (
                      <div className="flex flex-wrap items-center gap-1 pt-1 text-[10px] text-slate-400">
                        <Tag className="w-3 h-3 text-indigo-400" />
                        <span>
                          Tracks:{' '}
                          {Array.isArray(event.tracks) ? event.tracks.join(' • ') : event.tracks}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 self-start md:self-auto shrink-0">
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={Eye}
                      onClick={() => handleOpenRoster(event)}
                    >
                      Roster
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      icon={Edit}
                      onClick={() => handleOpenEdit(event)}
                    >
                      Edit
                    </Button>

                    <Button
                      variant="danger"
                      size="sm"
                      icon={Trash2}
                      onClick={() => {
                        setDeleteEventTarget(event);
                        setIsDeleteModalOpen(true);
                      }}
                    >
                      Delete
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PROJECT SUBMISSIONS REVIEW & SCORING */}
      {activeTab === 'submissions' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <FileCode className="w-5 h-5 text-indigo-400" />
                Project Submissions Review & Scoring Console
              </h2>
              <p className="text-xs text-slate-400">
                Select one of your hackathons to review squad project deliverables and submit judge scores.
              </p>
            </div>

            {events.length > 0 && (
              <div className="flex items-center gap-2">
                <label htmlFor="org-sub-event" className="text-xs text-slate-400">
                  Select Event:
                </label>
                <select
                  id="org-sub-event"
                  value={selectedEventId}
                  onChange={(e) => setSelectedEventId(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  {events.map((ev) => (
                    <option key={ev._id} value={ev._id}>
                      {ev.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {events.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title="No owned hackathons"
              description="Create a hackathon first to receive and judge student project submissions."
            />
          ) : submissionsLoading ? (
            <LoadingSpinner message="Querying event submissions from backend..." />
          ) : eventSubmissions.length === 0 ? (
            <EmptyState
              icon={FileCode}
              title="No submissions yet for this competition"
              description="Participating squads will appear here once they submit their project repository and deliverables."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {eventSubmissions.map((sub) => {
                const isEvaluated = sub.status === 'evaluated' && sub.score;

                return (
                  <Card
                    key={sub._id}
                    glow={isEvaluated}
                    className="p-5 bg-slate-900/80 border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-2 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold text-white">{sub.title}</h3>
                        <Badge
                          variant={isEvaluated ? 'open' : 'organizer'}
                          size="sm"
                          className="capitalize"
                        >
                          {sub.status.replace('_', ' ')}
                        </Badge>
                        <span className="text-xs text-slate-400">
                          Squad: <strong className="text-slate-200">{sub.team?.name}</strong>
                        </span>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                        {sub.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        <span className="inline-flex items-center gap-1 text-indigo-400">
                          <Tag className="w-3.5 h-3.5" /> Track: {sub.track}
                        </span>

                        {isSafeHttpUrl(sub.githubUrl) && (
                          <a
                            href={sub.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-slate-300 hover:text-white underline underline-offset-2"
                          >
                            <GitBranch className="w-3.5 h-3.5" /> Repository
                          </a>
                        )}

                        {isSafeHttpUrl(sub.demoUrl) && (
                          <a
                            href={sub.demoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-slate-300 hover:text-white underline underline-offset-2"
                          >
                            <Globe className="w-3.5 h-3.5" /> Live Demo
                          </a>
                        )}

                        <span className="text-slate-500">
                          Submitter: {sub.submittedBy?.name} ({sub.submittedBy?.email})
                        </span>
                      </div>

                      {isEvaluated && (
                        <div className="inline-flex flex-wrap items-center gap-3 px-3 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-800/60 text-xs">
                          <span className="text-emerald-400 font-bold flex items-center gap-1">
                            <Award className="w-3.5 h-3.5" /> Total Score: {sub.score.totalScore}/100
                          </span>
                          <span className="text-slate-400">
                            (Inno: {sub.score.innovation}, Tech: {sub.score.technicalImplementation}, UX:{' '}
                            {sub.score.designAndUx}, Pitch: {sub.score.presentation})
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
                      <Button
                        variant={isEvaluated ? 'outline' : 'primary'}
                        size="sm"
                        icon={Sliders}
                        onClick={() => handleOpenScoreModal(sub)}
                      >
                        {isEvaluated ? 'Re-Score' : 'Evaluate & Score'}
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: LEADERBOARD */}
      {activeTab === 'leaderboard' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
                Ranked Competition Leaderboard
              </h2>
              <p className="text-xs text-slate-400">
                Official ranking based on judge criteria evaluations out of 100 points.
              </p>
            </div>

            {events.length > 0 && (
              <div className="flex items-center gap-2">
                <label htmlFor="org-lb-event" className="text-xs text-slate-400">
                  Select Event:
                </label>
                <select
                  id="org-lb-event"
                  value={selectedEventId}
                  onChange={(e) => setSelectedEventId(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  {events.map((ev) => (
                    <option key={ev._id} value={ev._id}>
                      {ev.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {events.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title="No owned hackathons"
              description="Create a hackathon first to view its evaluated leaderboard."
            />
          ) : leaderboardLoading ? (
            <LoadingSpinner message="Calculating event leaderboard..." />
          ) : leaderboardData.length === 0 ? (
            <EmptyState
              icon={TrendingUp}
              title="No scored projects on leaderboard yet"
              description="Score squad project submissions in the 'Submissions' tab to populate this official leaderboard."
            />
          ) : (
            <Card className="overflow-hidden border-slate-800 bg-slate-900/90 p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                    <tr>
                      <th className="px-5 py-3.5">Rank</th>
                      <th className="px-5 py-3.5">Squad</th>
                      <th className="px-5 py-3.5">Project Title</th>
                      <th className="px-5 py-3.5">Track</th>
                      <th className="px-5 py-3.5 text-right">Final Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {leaderboardData.map((row) => (
                      <tr key={row.submissionId} className="hover:bg-slate-800/30 transition-colors">
                        <td className="px-5 py-3.5">
                          <span
                            className={`w-7 h-7 rounded-lg font-bold text-xs flex items-center justify-center border ${
                              row.rank === 1
                                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm'
                                : row.rank === 2
                                ? 'bg-slate-400/20 text-slate-200 border-slate-400/40'
                                : row.rank === 3
                                ? 'bg-amber-700/20 text-amber-400 border-amber-700/40'
                                : 'bg-slate-900 text-slate-400 border-slate-800'
                            }`}
                          >
                            #{row.rank}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 font-bold text-white">
                          {row.team?.name || 'Squad'}
                        </td>

                        <td className="px-5 py-3.5">
                          <div className="font-semibold text-slate-200">{row.title}</div>
                          {isSafeHttpUrl(row.githubUrl) && (
                            <a
                              href={row.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[10px] text-indigo-400 hover:underline flex items-center gap-1 mt-0.5"
                            >
                              <GitBranch className="w-3 h-3" /> View Code
                            </a>
                          )}
                        </td>

                        <td className="px-5 py-3.5">
                          <Badge variant="neutral" size="sm">
                            {row.track}
                          </Badge>
                        </td>

                        <td className="px-5 py-3.5 text-right font-black text-sm text-emerald-400">
                          {row.finalScore} / 100
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* CREATE EVENT MODAL (Complete with Dates & Deadlines) */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Publish New Hackathon / Contest"
        size="lg"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          {createError && (
            <Alert
              type="error"
              title="Creation Failed"
              message={createError}
              onClose={() => setCreateError('')}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="create-name"
                className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Hackathon / Contest Name
              </label>
              <input
                id="create-name"
                type="text"
                required
                value={createForm.name}
                onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                placeholder="e.g. NextGen Web3 & AI Hackathon 2026"
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="create-format"
                className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Format
              </label>
              <select
                id="create-format"
                value={createForm.format}
                onChange={(e) => setCreateForm({ ...createForm, format: e.target.value })}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
              >
                <option value="online">Online</option>
                <option value="offline">Offline / In-Person</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="create-size"
                className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Max Squad Size (1–20)
              </label>
              <input
                id="create-size"
                type="number"
                required
                min="1"
                max="20"
                value={createForm.maxTeamSize}
                onChange={(e) => setCreateForm({ ...createForm, maxTeamSize: e.target.value })}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="create-prize"
                className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Prize Pool
              </label>
              <input
                id="create-prize"
                type="text"
                value={createForm.prizePool}
                onChange={(e) => setCreateForm({ ...createForm, prizePool: e.target.value })}
                placeholder="e.g. $15,000"
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="create-status"
                className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Status
              </label>
              <select
                id="create-status"
                value={createForm.status}
                onChange={(e) => setCreateForm({ ...createForm, status: e.target.value })}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
              >
                <option value="upcoming">Upcoming</option>
                <option value="open">Registration Open</option>
                <option value="live">Live Now</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="create-reg-deadline"
                className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Registration Deadline
              </label>
              <input
                id="create-reg-deadline"
                type="date"
                value={createForm.registrationDeadline}
                onChange={(e) =>
                  setCreateForm({ ...createForm, registrationDeadline: e.target.value })
                }
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="create-start-date"
                className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Start Date
              </label>
              <input
                id="create-start-date"
                type="date"
                value={createForm.startDate}
                onChange={(e) => setCreateForm({ ...createForm, startDate: e.target.value })}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="create-end-date"
                className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Submission End Date
              </label>
              <input
                id="create-end-date"
                type="date"
                value={createForm.endDate}
                onChange={(e) => setCreateForm({ ...createForm, endDate: e.target.value })}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="create-tracks"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Tracks (Comma-separated)
            </label>
            <input
              id="create-tracks"
              type="text"
              value={createForm.tracks}
              onChange={(e) => setCreateForm({ ...createForm, tracks: e.target.value })}
              placeholder="e.g. GenAI, Web3, FinTech, Cybersecurity"
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="create-themes"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Themes / Problem Statement Description
            </label>
            <textarea
              id="create-themes"
              rows={2}
              value={createForm.themes}
              onChange={(e) => setCreateForm({ ...createForm, themes: e.target.value })}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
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
              isLoading={createLoading}
              icon={CalendarPlus}
            >
              Publish Hackathon
            </Button>
          </div>
        </form>
      </Modal>

      {/* EDIT EVENT MODAL (Complete with Team Limit, Prize, Dates & Themes) */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Hackathon Parameters"
        size="lg"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          {editError && (
            <Alert
              type="error"
              title="Update Failed"
              message={editError}
              onClose={() => setEditError('')}
            />
          )}

          <div>
            <label
              htmlFor="edit-name"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Contest Name
            </label>
            <input
              id="edit-name"
              type="text"
              required
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="edit-size"
                className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Max Squad Size
              </label>
              <input
                id="edit-size"
                type="number"
                required
                min="1"
                max="20"
                value={editForm.maxTeamSize}
                onChange={(e) => setEditForm({ ...editForm, maxTeamSize: e.target.value })}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="edit-format"
                className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Format
              </label>
              <select
                id="edit-format"
                value={editForm.format}
                onChange={(e) => setEditForm({ ...editForm, format: e.target.value })}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
              >
                <option value="online">Online</option>
                <option value="offline">Offline</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="edit-status"
                className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Status
              </label>
              <select
                id="edit-status"
                value={editForm.status}
                onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
              >
                <option value="upcoming">Upcoming</option>
                <option value="open">Registration Open</option>
                <option value="live">Live</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="edit-reg-deadline"
                className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Registration Deadline
              </label>
              <input
                id="edit-reg-deadline"
                type="date"
                value={editForm.registrationDeadline}
                onChange={(e) =>
                  setEditForm({ ...editForm, registrationDeadline: e.target.value })
                }
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="edit-start-date"
                className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Start Date
              </label>
              <input
                id="edit-start-date"
                type="date"
                value={editForm.startDate}
                onChange={(e) => setEditForm({ ...editForm, startDate: e.target.value })}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="edit-end-date"
                className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Submission End Date
              </label>
              <input
                id="edit-end-date"
                type="date"
                value={editForm.endDate}
                onChange={(e) => setEditForm({ ...editForm, endDate: e.target.value })}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="edit-prize"
                className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Prize Pool
              </label>
              <input
                id="edit-prize"
                type="text"
                value={editForm.prizePool}
                onChange={(e) => setEditForm({ ...editForm, prizePool: e.target.value })}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="edit-tracks"
                className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Tracks (Comma-separated)
              </label>
              <input
                id="edit-tracks"
                type="text"
                value={editForm.tracks}
                onChange={(e) => setEditForm({ ...editForm, tracks: e.target.value })}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="edit-themes"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Themes / Problem Statement
            </label>
            <textarea
              id="edit-themes"
              rows={2}
              value={editForm.themes}
              onChange={(e) => setEditForm({ ...editForm, themes: e.target.value })}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => setIsEditModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md" isLoading={editLoading}>
              Save Parameters
            </Button>
          </div>
        </form>
      </Modal>

      {/* SCORING CONSOLE MODAL */}
      <Modal
        isOpen={isScoreModalOpen}
        onClose={() => setIsScoreModalOpen(false)}
        title={`Evaluation Console — "${scoringSub?.title}"`}
        size="lg"
      >
        <form onSubmit={handleScoreSubmit} className="space-y-4">
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
            <div className="text-slate-400">
              Squad: <strong className="text-white">{scoringSub?.team?.name}</strong> • Track:{' '}
              <strong className="text-indigo-400">{scoringSub?.track}</strong>
            </div>
            {isSafeHttpUrl(scoringSub?.githubUrl) && (
              <a
                href={scoringSub.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-400 hover:underline flex items-center gap-1 font-mono text-[11px]"
              >
                <GitBranch className="w-3.5 h-3.5" /> {scoringSub.githubUrl}
              </a>
            )}
          </div>

          {scoreError && (
            <Alert
              type="error"
              title="Scoring Error"
              message={scoreError}
              onClose={() => setScoreError('')}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="score-inno" className="font-semibold text-slate-300">
                  1. Innovation (0–25)
                </label>
                <span className="font-bold text-indigo-400">{scoreForm.innovation} / 25</span>
              </div>
              <input
                id="score-inno"
                type="range"
                min="0"
                max="25"
                value={scoreForm.innovation}
                onChange={(e) => setScoreForm({ ...scoreForm, innovation: e.target.value })}
                className="w-full accent-indigo-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="score-tech" className="font-semibold text-slate-300">
                  2. Technical Implementation (0–25)
                </label>
                <span className="font-bold text-indigo-400">
                  {scoreForm.technicalImplementation} / 25
                </span>
              </div>
              <input
                id="score-tech"
                type="range"
                min="0"
                max="25"
                value={scoreForm.technicalImplementation}
                onChange={(e) =>
                  setScoreForm({ ...scoreForm, technicalImplementation: e.target.value })
                }
                className="w-full accent-indigo-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="score-ux" className="font-semibold text-slate-300">
                  3. Design & UX (0–25)
                </label>
                <span className="font-bold text-indigo-400">{scoreForm.designAndUx} / 25</span>
              </div>
              <input
                id="score-ux"
                type="range"
                min="0"
                max="25"
                value={scoreForm.designAndUx}
                onChange={(e) => setScoreForm({ ...scoreForm, designAndUx: e.target.value })}
                className="w-full accent-indigo-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="score-pres" className="font-semibold text-slate-300">
                  4. Presentation & Pitch (0–25)
                </label>
                <span className="font-bold text-indigo-400">{scoreForm.presentation} / 25</span>
              </div>
              <input
                id="score-pres"
                type="range"
                min="0"
                max="25"
                value={scoreForm.presentation}
                onChange={(e) => setScoreForm({ ...scoreForm, presentation: e.target.value })}
                className="w-full accent-indigo-500"
              />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Calculated Total Score:
            </span>
            <span className="text-xl font-black text-emerald-400">{calculatedTotal} / 100 pts</span>
          </div>

          <div>
            <label
              htmlFor="score-feedback"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Judge Evaluation Feedback
            </label>
            <textarea
              id="score-feedback"
              rows={3}
              value={scoreForm.feedback}
              onChange={(e) => setScoreForm({ ...scoreForm, feedback: e.target.value })}
              placeholder="Provide constructive feedback on architecture, execution, and presentation..."
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => setIsScoreModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={scoreLoading}
              icon={Award}
            >
              Submit Official Evaluation
            </Button>
          </div>
        </form>
      </Modal>

      {/* TEAMS & ROSTER INSPECTION MODAL (With Member Management) */}
      <Modal
        isOpen={isRosterModalOpen}
        onClose={() => setIsRosterModalOpen(false)}
        title={`Roster Inspection — "${activeEventRoster?.name}"`}
        size="lg"
      >
        <div className="space-y-4">
          {rosterError && (
            <Alert
              type="error"
              title="Roster Notice"
              message={rosterError}
              onClose={() => setRosterError('')}
            />
          )}

          {rosterLoading ? (
            <LoadingSpinner message="Fetching organizer roster from backend..." />
          ) : !rosterData || rosterData.teams.length === 0 ? (
            <div className="p-8 rounded-xl bg-slate-950/60 border border-dashed border-slate-800 text-center">
              <Users className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p className="text-sm text-slate-300 font-medium">No teams registered yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {rosterData.teams.map((team, idx) => (
                <div
                  key={team._id}
                  className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-white">
                      #{idx + 1} {team.name}
                    </h4>
                    <Badge variant="open" size="sm">
                      {team.members.length} / {activeEventRoster?.maxTeamSize} Members
                    </Badge>
                  </div>

                  <div className="space-y-1.5">
                    {team.members.map((member, mIdx) => {
                      const key = `${team._id}:${member._id}`;
                      return (
                        <div
                          key={member._id || mIdx}
                          className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs"
                        >
                          <div className="flex flex-wrap items-center gap-3 min-w-0">
                            <span className="text-slate-200 font-medium flex items-center gap-1.5">
                              <User className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                              {member.name}
                            </span>
                            <span className="text-slate-400 font-mono text-[11px] flex items-center gap-1 truncate">
                              <Mail className="w-3 h-3 text-slate-500 shrink-0" />
                              {member.email}
                            </span>
                          </div>

                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            icon={UserMinus}
                            isLoading={removingMemberKey === key}
                            onClick={() =>
                              handleRemoveParticipant(team._id, member._id, member.name)
                            }
                            aria-label={`Remove ${member.name}`}
                          >
                            Remove
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>

      {/* DELETE CONFIRMATION MODAL */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Contest Deletion"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-300">
            Are you sure you want to delete{' '}
            <strong className="text-white">&ldquo;{deleteEventTarget?.name}&rdquo;</strong>? This will permanently delete associated squad registrations and deliverables.
          </p>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => setIsDeleteModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="md"
              isLoading={deleteLoading}
              icon={Trash2}
              onClick={handleDeleteConfirm}
            >
              Delete Contest
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default OrganizerDashboard;
