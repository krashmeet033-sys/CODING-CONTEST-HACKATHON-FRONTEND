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
  Clock,
  Shield,
  Eye,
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
      setError(err.message || 'Failed to fetch competitions');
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
      setCreateError('Contest name and max team size are required');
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

      setSuccessMsg(`Contest "${createForm.name.trim()}" published successfully!`);
      setIsCreateModalOpen(false);
      setCreateForm({ name: '', maxTeamSize: 4 });
      await fetchEvents();
    } catch (err) {
      setCreateError(err.message || 'Failed to create contest');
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

      setSuccessMsg('Contest details updated successfully!');
      setIsEditModalOpen(false);
      await fetchEvents();
    } catch (err) {
      setEditError(err.message || 'Failed to update contest');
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
      setSuccessMsg(`Contest "${deleteEventTarget.name}" deleted successfully.`);
      setIsDeleteModalOpen(false);
      setDeleteEventTarget(null);
      await fetchEvents();
    } catch (err) {
      setError(err.message || 'Failed to delete contest');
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Badge variant="organizer" dot size="sm">
              Organizer Authority
            </Badge>
            <span className="text-xs text-slate-400">Signed in as <strong className="text-slate-200">{user?.name}</strong></span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            CodeArena Contest Governance
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Create coding contests, configure maximum team-size limits, and inspect student registrations.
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
          className="shadow-lg shadow-indigo-600/20"
        >
          Create New Contest
        </Button>
      </div>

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
          title="Organizer Notice"
          message={error}
          onClose={() => setError('')}
        />
      )}

      {/* Organizer Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card className="p-5">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Published Contests
          </div>
          <div className="text-3xl font-black text-white">{events.length}</div>
          <div className="text-[11px] text-indigo-400 mt-1">Active competitions under management</div>
        </Card>

        <Card className="p-5">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            System Privileges
          </div>
          <div className="text-lg font-bold text-amber-300">Organizer Level</div>
          <div className="text-[11px] text-slate-400 mt-1">Full CRUD & Participant Roster Authority</div>
        </Card>

        <Card className="p-5">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Capacity Guard
          </div>
          <div className="text-lg font-bold text-emerald-400">Database Enforced</div>
          <div className="text-[11px] text-slate-400 mt-1">1 Team / Event / Student</div>
        </Card>
      </div>

      {/* Events Table / Grid */}
      {loading ? (
        <LoadingSpinner message="Querying contest catalog from backend..." />
      ) : events.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No contests published yet"
          description="Create your first hackathon or coding contest to allow collegiate students to participate."
          actionText="Create First Contest"
          onAction={() => setIsCreateModalOpen(true)}
        />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-400" />
              Manage Active Contests ({events.length})
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {events.map((event) => (
              <Card
                key={event._id}
                hoverEffect
                className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 bg-slate-900/80 border-slate-800"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-white leading-snug">
                      {event.name}
                    </h3>
                    <Badge variant="open" size="sm">
                      Max Team: {event.maxTeamSize}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      Created: {new Date(event.createdAt).toLocaleDateString()}
                    </span>
                    <span>•</span>
                    <span>
                      Organizer: <strong className="text-slate-300">{event.organizer?.name || 'Prof. Jenkins'}</strong>
                    </span>
                    <span>•</span>
                    <span className="font-mono text-slate-400">ID: {event._id.slice(-6)}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={Eye}
                    onClick={() => handleOpenRoster(event)}
                  >
                    Inspect Roster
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

      {/* CREATE EVENT MODAL */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Publish New Contest / Hackathon"
        size="md"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <p className="text-xs text-slate-400 leading-relaxed">
            Specify the contest name and the maximum permitted squad size. The backend will enforce this limit on all registrations.
          </p>

          {createError && (
            <Alert
              type="error"
              title="Creation Failed"
              message={createError}
              onClose={() => setCreateError('')}
            />
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Contest / Hackathon Name
            </label>
            <input
              type="text"
              required
              value={createForm.name}
              onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
              placeholder="e.g. National CodeSprint 2026"
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Maximum Team Size (Members per Squad)
            </label>
            <input
              type="number"
              required
              min="1"
              max="20"
              value={createForm.maxTeamSize}
              onChange={(e) => setCreateForm({ ...createForm, maxTeamSize: e.target.value })}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
            />
            <span className="text-[11px] text-slate-400 mt-1 block">
              Enter 1 for individual solo contests, or 2 to 10 for team hackathons.
            </span>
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
              Publish Contest
            </Button>
          </div>
        </form>
      </Modal>

      {/* EDIT EVENT MODAL */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Contest Parameters"
        size="md"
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
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Contest Name
            </label>
            <input
              type="text"
              required
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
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
              onChange={(e) => setEditForm({ ...editForm, maxTeamSize: e.target.value })}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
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
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={editLoading}
            >
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* DELETE CONFIRMATION MODAL */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Contest Deletion"
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-rose-950/30 border border-rose-800/60 text-rose-300">
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
            <span className="text-xs font-medium">
              This action permanently deletes this contest and removes associated squad registrations.
            </span>
          </div>

          <p className="text-sm text-slate-300">
            Are you sure you want to delete <strong className="text-white">"{deleteEventTarget?.name}"</strong>?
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

      {/* TEAMS & MEMBER ROSTER INSPECTION MODAL */}
      <Modal
        isOpen={isRosterModalOpen}
        onClose={() => setIsRosterModalOpen(false)}
        title={`Roster Inspection — "${activeEventRoster?.name}"`}
        size="lg"
      >
        <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
          {rosterError && (
            <Alert
              type="error"
              title="Roster Load Error"
              message={rosterError}
              onClose={() => setRosterError('')}
            />
          )}

          {rosterLoading ? (
            <LoadingSpinner message="Fetching live organizer roster from backend..." />
          ) : !rosterData || rosterData.teams.length === 0 ? (
            <div className="p-8 rounded-xl bg-slate-950/60 border border-dashed border-slate-800 text-center">
              <Users className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p className="text-sm text-slate-300 font-medium">No teams registered yet</p>
              <p className="text-xs text-slate-400 mt-1">
                Students have not formed or joined any squads for this contest yet.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-800">
                <span>
                  Total Registered Squads: <strong className="text-white">{rosterData.count}</strong>
                </span>
                <span>
                  Max Team Capacity: <strong className="text-indigo-400">{activeEventRoster?.maxTeamSize}</strong>
                </span>
              </div>

              <div className="space-y-3">
                {rosterData.teams.map((team, idx) => (
                  <div
                    key={team._id}
                    className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-indigo-600/20 text-indigo-400 font-bold text-xs flex items-center justify-center border border-indigo-500/30">
                          {idx + 1}
                        </span>
                        <h4 className="text-sm font-bold text-white">{team.name}</h4>
                      </div>
                      <Badge variant="open" size="sm">
                        {team.members.length} / {activeEventRoster?.maxTeamSize} Members
                      </Badge>
                    </div>

                    <div className="text-xs text-slate-400">
                      Team Creator:{' '}
                      <strong className="text-slate-200">
                        {team.createdBy?.name || 'Student'} ({team.createdBy?.email})
                      </strong>
                    </div>

                    {/* Member Roster List */}
                    <div className="pt-2 border-t border-slate-800/80">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-2">
                        Student Participant Roster:
                      </span>
                      <div className="space-y-1.5">
                        {team.members.map((member, mIdx) => (
                          <div
                            key={member._id || mIdx}
                            className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs"
                          >
                            <span className="text-slate-200 font-medium flex items-center gap-2">
                              <User className="w-3.5 h-3.5 text-indigo-400" />
                              {member.name}
                            </span>
                            <span className="text-slate-400 flex items-center gap-1.5 font-mono text-[11px]">
                              <Mail className="w-3 h-3 text-slate-500" />
                              {member.email}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default OrganizerDashboard;
