import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Alert from '../components/ui/Alert';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import axiosClient from '../api/axiosClient';

export const AdminDashboard = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingUserId, setUpdatingUserId] = useState(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await axiosClient.get('/admin/users');
      setUsers(res.data?.users || []);
    } catch (err) {
      setError(err.data?.message || err.message || 'Failed to load user catalog');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId, targetRole) => {
    try {
      setUpdatingUserId(userId);
      setError('');
      const res = await axiosClient.put(`/admin/users/${userId}/role`, {
        role: targetRole,
      });

      setSuccessMsg(res.data?.message || `User role updated to ${targetRole}`);
      await fetchUsers();
    } catch (err) {
      setError(err.data?.message || err.message || 'Failed to update user role');
    } finally {
      setUpdatingUserId(null);
    }
  };

  const filteredUsers = users.filter((u) =>
    u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.role?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const studentCount = users.filter((u) => u.role === 'student').length;
  const organizerCount = users.filter((u) => u.role === 'organizer').length;
  const adminCount = users.filter((u) => u.role === 'admin').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Badge variant="admin" dot size="sm">
              Root Authority Console
            </Badge>
            <span className="text-xs text-slate-400">Signed in as <strong className="text-slate-200">{user?.name}</strong></span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Security & Role Governance
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Authorize faculty organizers, inspect registered accounts, and manage system privileges.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant="open" dot size="md">
            {users.length} Registered Accounts
          </Badge>
        </div>
      </div>

      {/* Global Alerts */}
      {successMsg && (
        <Alert
          type="success"
          title="Role Updated"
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
            <Button variant="outline" size="sm" icon={RefreshCw} onClick={fetchUsers}>
              Retry
            </Button>
          </div>
        </Alert>
      )}

      {/* System Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="p-4 bg-slate-900/80 border-slate-800">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Total Users
          </div>
          <div className="text-2xl font-black text-white">{users.length}</div>
          <div className="text-[10px] text-slate-500 mt-1">All database identities</div>
        </Card>

        <Card className="p-4 bg-slate-900/80 border-slate-800">
          <div className="text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-1">
            Students
          </div>
          <div className="text-2xl font-black text-indigo-300">{studentCount}</div>
          <div className="text-[10px] text-slate-500 mt-1">Default public tier</div>
        </Card>

        <Card className="p-4 bg-slate-900/80 border-slate-800">
          <div className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-1">
            Organizers
          </div>
          <div className="text-2xl font-black text-amber-300">{organizerCount}</div>
          <div className="text-[10px] text-slate-500 mt-1">Faculty & contest admins</div>
        </Card>

        <Card className="p-4 bg-slate-900/80 border-slate-800">
          <div className="text-xs font-semibold text-rose-400 uppercase tracking-wider mb-1">
            Administrators
          </div>
          <div className="text-2xl font-black text-rose-300">{adminCount}</div>
          <div className="text-[10px] text-slate-500 mt-1">Privileged root access</div>
        </Card>
      </div>

      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by student name, email, or role..."
            className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs text-slate-400">
          <strong>Security Policy:</strong> Public registration grants <span className="text-indigo-400">Student</span> role only. Only administrators can promote users to <span className="text-amber-400">Organizer</span>.
        </div>
      </div>

      {/* User Table / Roster */}
      {loading ? (
        <LoadingSpinner message="Querying platform directory..." />
      ) : filteredUsers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users found"
          description={searchQuery ? `No users matched "${searchQuery}"` : 'User directory is currently empty.'}
        />
      ) : (
        <Card className="overflow-hidden border-slate-800 bg-slate-900/90 p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Email Address</th>
                  <th className="px-5 py-3.5">Current Role</th>
                  <th className="px-5 py-3.5">Registered</th>
                  <th className="px-5 py-3.5 text-right">Assign Privileges</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredUsers.map((u) => {
                  const isUpdating = updatingUserId === u._id;
                  const isSelf = u._id === user?.id || u._id === user?._id;

                  return (
                    <tr key={u._id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-slate-200">{u.name}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{u._id}</div>
                      </td>

                      <td className="px-5 py-3.5 font-mono text-slate-300">
                        {u.email}
                      </td>

                      <td className="px-5 py-3.5">
                        <Badge
                          variant={u.role === 'admin' ? 'admin' : u.role === 'organizer' ? 'organizer' : 'student'}
                          size="sm"
                        >
                          {u.role?.toUpperCase()}
                        </Badge>
                      </td>

                      <td className="px-5 py-3.5 text-slate-400">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>

                      <td className="px-5 py-3.5 text-right space-x-2">
                        {isSelf ? (
                          <span className="text-[10px] text-slate-500 italic">Current Session</span>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            {u.role !== 'student' && (
                              <button
                                type="button"
                                disabled={isUpdating}
                                onClick={() => handleRoleChange(u._id, 'student')}
                                className="px-2.5 py-1 rounded-lg bg-indigo-950/60 hover:bg-indigo-900/60 border border-indigo-700/50 text-[10px] text-indigo-300 transition-colors cursor-pointer"
                              >
                                Set Student
                              </button>
                            )}

                            {u.role !== 'organizer' && (
                              <button
                                type="button"
                                disabled={isUpdating}
                                onClick={() => handleRoleChange(u._id, 'organizer')}
                                className="px-2.5 py-1 rounded-lg bg-amber-950/60 hover:bg-amber-900/60 border border-amber-700/50 text-[10px] text-amber-300 transition-colors cursor-pointer"
                              >
                                Make Organizer
                              </button>
                            )}

                            {u.role !== 'admin' && (
                              <button
                                type="button"
                                disabled={isUpdating}
                                onClick={() => handleRoleChange(u._id, 'admin')}
                                className="px-2.5 py-1 rounded-lg bg-rose-950/60 hover:bg-rose-900/60 border border-rose-700/50 text-[10px] text-rose-300 transition-colors cursor-pointer"
                              >
                                Grant Admin
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};

export default AdminDashboard;
