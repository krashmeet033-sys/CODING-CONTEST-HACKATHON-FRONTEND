import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  CalendarPlus,
  Users,
  Edit,
  Trash2,
  Calendar,
  Layers,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Mail,
  User,
  X,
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

export const OrganizerDashboard = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Create Event Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createForm, setCreateForm] = useState({ name: '', maxTeamSize: 4 });
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState('');

  // Edit Event Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editEventId, setEditEventId] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', maxTeamSize: 4 });
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');

  // Delete Event Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteEventTarget, setDeleteEventTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Teams & Roster Inspection Modal State
  const [isRosterModalOpen, setIsRosterModalOpen] = useState(false);
  const [activeEventRoster, setActiveEventRoster] = useState(null);
  const [rosterData, setRosterData] = useState(null);
  const [rosterLoading, setRosterLoading] = useState(false);
  const [rosterError, setRosterError] = useState('');

  // Fetch all events
  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await axiosClient.get('/events');
      setEvents(res.data?.events || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Handle Create Event Submit
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!createForm.name.trim() || !createForm.maxTeamSize) {
      setCreateError('Name and maximum team size are required');
      return;
    }

    const teamSize = parseInt(createForm.maxTeamSize, 10);
    if (isNaN(teamSize) || teamSize < 1) {
      setCreateError('Maximum team size must be a positive integer (e.g. 1 to 10)');
      return;
    }

    try {
      setCreateLoading(true);
      setCreateError('');
      await axiosClient.post('/events', {
        name: createForm.name.trim(),
        maxTeamSize: teamSize,
      });

      setSuccessMsg(`Event "${createForm.name.trim()}" published successfully!`);
      setIsCreateModalOpen(false);
      setCreateForm({ name: '', maxTeamSize: 4 });
      await fetchEvents();
    } catch (err) {
      setCreateError(err.message || 'Failed to create event');
    } finally {
      setCreateLoading(false);
    }
  };

  // Open Edit Modal
  const handleOpenEdit = (event) => {
    setEditEventId(event._id);
    setEditForm({
      name: event.name,
      maxTeamSize: event.maxTeamSize,
    });
    setEditError('');
    setIsEditModalOpen(true);
  };

  // Handle Edit Event Submit
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const teamSize = parseInt(editForm.maxTeamSize, 10);
    if (isNaN(teamSize) || teamSize < 1) {
      setEditError('Maximum team size must be a positive integer');
      return;
    }

    try {
      setEditLoading(true);
      setEditError('');
      await axiosClient.put(`/events/${editEventId}`, {
        name: editForm.name.trim(),
        maxTeamSize: teamSize,
      });

      setSuccessMsg('Event details updated successfully!');
      setIsEditModalOpen(false);
      await fetchEvents();
    } catch (err) {
      setEditError(err.message || 'Failed to update event');
    } finally {
      setEditLoading(false);
    }
  };

  // Open Delete Confirmation
  const handleOpenDelete = (event) => {
    setDeleteEventTarget(event);
    setIsDeleteModalOpen(true);
  };

  // Handle Delete Confirmation
  const handleDeleteConfirm = async () => {
    if (!deleteEventTarget) return;

    try {
      setDeleteLoading(true);
      await axiosClient.delete(`/events/${deleteEventTarget._id}`);
      setSuccessMsg(`Event "${deleteEventTarget.name}" deleted successfully.`);
      setIsDeleteModalOpen(false);
      setDeleteEventTarget(null);
      await fetchEvents();
    } catch (err) {
      setError(err.message || 'Failed to delete event');
    } finally {
      setDeleteLoading(false);
    }
  };

  // Open Teams & Member Roster
  const handleOpenRoster = async (event) => {
    setActiveEventRoster(event);
    setIsRosterModalOpen(true);
    setRosterLoading(true);
    setRosterError('');
    setRosterData(null);

    try {
      const res = await axiosClient.get(`/teams/event/${event._id}`);
      setRosterData(res.data);
    } catch (err) {
      setRosterError(err.message || 'Failed to load team roster for this event');
    } finally {
      setRosterLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="organizer" dot>
              Organizer Portal
            </Badge>
            <span className="text-xs text-slate-400">Signed in as <strong>{user?.name}</strong></span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            CodeArena Event Governance
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Create coding contests, manage team-size limits, and inspect student registrations
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          icon={CalendarPlus}
          onClick={() => {
            setCreateError('');
            setIsCreateModalOpen(true);
          }}
        >
          Create New Event
        </Button>
      </div>

      {/* Global Alerts */}
      {successMsg && (
        <Alert
          type="success"
          title="Action Completed"
          message={successMsg}
          onClose={() => setSuccessMsg('')}
          className="mb-6"
        />
      )}

      {error && (
        <Alert
          type="error"
          title="Organizer Notice"
          message={error}
          onClose={() => setError('')}
          className="mb-6"
        />
      )}

      {/* Organizer Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <Card>
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Published Contests
          </div>
          <div className="text-3xl font-black text-white">{events.length}</div>
          <div className="text-[11px] text-indigo-400 mt-1">Active competitions</div>
        </Card>

        <Card>
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            System Privileges
          </div>
          <div className="text-lg font-bold text-amber-300">Organizer Access</div>
          <div className="text-[11px] text-slate-400 mt-1">Full CRUD & Roster Authority</div>
        </Card>

        <Card>
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Team Cap Rules
          </div>
          <div className="text-lg font-bold text-emerald-400">Database Enforced</div>
          <div className="text-[11px] text-slate-400 mt-1">1 Team / Event / Student</div>
        </Card>
      </div>

      {/* Events Table / Grid */}
      {loading ? (
        <LoadingSpinner message="Loading organizer dashboard..." />
      ) : events.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No events created yet"
          description="Create your first hackathon or coding contest to allow students to participate."
          actionText="Create First Event"
          onAction={() => setIsCreateModalOpen(true)}
        />
      ) : (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-white mb-2">Manage Active Contests</h2>
          <div className="grid grid-cols-1 gap-4">
            {events.map((event) => (
              <Card
                key={event._id}
                hoverEffect
                className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-white leading-snug">
                      {event.name}
                    </h3>
                    <Badge variant="open" size="sm">
                      Max Team: {event.maxTeamSize}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                    <span>
                      Created: {new Date(event.createdAt).toLocaleDateString()}
                    </span>
                    <span>•</span>
                    <span>
                      Organizer: <strong className="text-slate-300">{event.organizer?.name || user?.name}</strong>
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
                  <Button
                    variant="outline"
                    size="sm"
                    icon={Users}
                    onClick={() => handleOpenRoster(event)}
                  >
                    View Teams & Roster
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    icon={Edit}
                    onClick={() => handleOpenEdit(event)}
                  >
                    Edit
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    icon={Trash2}
                    className="text-rose-400 hover:text-rose-300 hover:bg-rose-950/30"
                    onClick={() => handleOpenDelete(event)}
                  >
                    Delete
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Modal: Create Event */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Hackathon / Coding Contest"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          {createError && <Alert type="error" message={createError} />}

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Event Name
            </label>
            <input
              type="text"
              required
              autoFocus
              value={createForm.name}
              onChange={(e) =>
                setCreateForm({ ...createForm, name: e.target.value })
              }
              placeholder="e.g. National CodeSprint Hackathon 2026"
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Maximum Team Size (Members per Team)
            </label>
            <input
              type="number"
              required
              min="1"
              max="20"
              value={createForm.maxTeamSize}
              onChange={(e) =>
                setCreateForm({ ...createForm, maxTeamSize: e.target.value })
              }
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Teams created by students cannot exceed this member limit.
            </p>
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
              isLoading={createLoading}
              icon={CalendarPlus}
            >
              Publish Event
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Edit Event */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Event Details"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          {editError && <Alert type="error" message={editError} />}

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Event Name
            </label>
            <input
              type="text"
              required
              value={editForm.name}
              onChange={(e) =>
                setEditForm({ ...editForm, name: e.target.value })
              }
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Maximum Team Size
            </label>
            <input
              type="number"
              required
              min="1"
              max="20"
              value={editForm.maxTeamSize}
              onChange={(e) =>
                setEditForm({ ...editForm, maxTeamSize: e.target.value })
              }
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <Button
              variant="outline"
              size="md"
              type="button"
              onClick={() => setIsEditModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="md"
              type="submit"
              isLoading={editLoading}
            >
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Delete Confirmation */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Event Deletion"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-300 leading-relaxed">
            Are you sure you want to delete the event <strong>"{deleteEventTarget?.name}"</strong>?
          </p>
          <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-800/40 text-xs text-rose-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>This action permanently deletes the contest from the database.</span>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <Button
              variant="outline"
              size="md"
              onClick={() => setIsDeleteModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="md"
              isLoading={deleteLoading}
              onClick={handleDeleteConfirm}
            >
              Delete Event
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal: Full Teams and Participant Roster */}
      <Modal
        isOpen={isRosterModalOpen}
        onClose={() => setIsRosterModalOpen(false)}
        title={`Registered Teams Roster — ${activeEventRoster?.name || ''}`}
        maxWidth="max-w-3xl"
      >
        <div className="space-y-4">
          {rosterLoading ? (
            <LoadingSpinner message="Fetching team rosters and participants..." />
          ) : rosterError ? (
            <Alert type="error" message={rosterError} />
          ) : !rosterData || rosterData.teams.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No teams registered yet"
              description="No students have formed or joined teams in this event so far."
            />
          ) : (
            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
              <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-800">
                <span>Total Teams: <strong>{rosterData.count}</strong></span>
                <span>Max Allowed per Team: <strong>{rosterData.event?.maxTeamSize}</strong></span>
              </div>

              {rosterData.teams.map((team, idx) => (
                <div
                  key={team._id || idx}
                  className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h4 className="text-base font-bold text-white flex items-center gap-2">
                        <span>{team.name}</span>
                        <Badge variant="open" size="sm">
                          {team.members?.length || 0} / {rosterData.event?.maxTeamSize} Members
                        </Badge>
                      </h4>
                      <div className="text-xs text-slate-400 mt-0.5">
                        Created by:{' '}
                        <strong className="text-slate-300">
                          {team.createdBy?.name || 'Student'}
                        </strong>{' '}
                        ({team.createdBy?.email})
                      </div>
                    </div>
                  </div>

                  {/* Members List */}
                  <div>
                    <h5 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Roster Members
                    </h5>
                    {team.members && team.members.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {team.members.map((member, mIdx) => (
                          <div
                            key={member._id || mIdx}
                            className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between gap-2"
                          >
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-md bg-indigo-600/20 text-indigo-400 flex items-center justify-center text-xs font-bold">
                                {member.name ? member.name[0].toUpperCase() : 'S'}
                              </div>
                              <div className="text-left">
                                <span className="text-xs font-semibold text-slate-200 block truncate max-w-[120px]">
                                  {member.name}
                                </span>
                                <span className="text-[10px] text-slate-400 block truncate max-w-[140px]">
                                  {member.email}
                                </span>
                              </div>
                            </div>
                            <Badge variant="student" size="sm" className="text-[10px] py-0 px-1.5">
                              {member.role || 'student'}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 italic">No registered members found.</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-end pt-4 border-t border-slate-800">
            <Button
              variant="outline"
              size="md"
              onClick={() => setIsRosterModalOpen(false)}
            >
              Close Roster
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default OrganizerDashboard;
