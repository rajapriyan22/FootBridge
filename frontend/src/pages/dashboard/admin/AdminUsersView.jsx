import React, { useState, useEffect } from 'react';
import { 
  Users, Search, ShieldCheck, UserX, 
  UserCheck, AlertCircle, CheckCircle2 
} from 'lucide-react';
import api from '../../../services/api';
import { ConfirmationModal } from '../../../components/common/ConfirmationModal';

export const AdminUsersView = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Status toggle modal
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/users');
      if (res.data?.data) {
        setUsers(res.data.data);
      }
    } catch (err) {
      console.warn('Error fetching users:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenToggle = (u) => {
    setSelectedUser(u);
    setReason(u.active ? 'Account suspended for review' : 'Account reactivated by administrator');
    setModalOpen(true);
  };

  const handleConfirmToggle = async () => {
    if (!selectedUser) return;
    setSubmitting(true);
    try {
      await api.post('/admin/users/status', {
        userId: selectedUser.id,
        active: !selectedUser.active,
        reason,
      });
      setModalOpen(false);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not update user status');
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = users.filter((u) => 
    u.fullName.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Platform User Directory</h1>
          <p className="text-xs text-slate-500 mt-1">Manage platform accounts, role assignments, and active states.</p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or role..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
              <tr>
                <th className="py-3.5 px-6">User</th>
                <th className="py-3.5 px-6">Role</th>
                <th className="py-3.5 px-6">Phone</th>
                <th className="py-3.5 px-6">Status</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/80 transition">
                  <td className="py-4 px-6">
                    <div className="font-bold text-slate-900">{u.fullName}</div>
                    <div className="text-slate-400 text-[11px]">{u.email}</div>
                  </td>
                  <td className="py-4 px-6">
                    <span className="font-mono text-[11px] font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">
                      {u.role.replace('ROLE_', '')}
                    </span>
                  </td>
                  <td className="py-4 px-6">{u.phone || '—'}</td>
                  <td className="py-4 px-6">
                    {u.active ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3" /> Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full">
                        <UserX className="w-3 h-3" /> Suspended
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-6 text-right">
                    {u.role !== 'ROLE_ADMIN' && (
                      <button
                        onClick={() => handleOpenToggle(u)}
                        className={`text-xs font-bold px-3 py-1.5 rounded-lg transition ${
                          u.active 
                            ? 'text-rose-600 hover:bg-rose-50' 
                            : 'text-emerald-600 hover:bg-emerald-50'
                        }`}
                      >
                        {u.active ? 'Suspend' : 'Reactivate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirmToggle}
        title={selectedUser?.active ? 'Suspend Account' : 'Reactivate Account'}
        confirmText={selectedUser?.active ? 'Confirm Suspension' : 'Reactivate'}
        confirmVariant={selectedUser?.active ? 'rose' : 'emerald'}
        loading={submitting}
      >
        {selectedUser && (
          <div className="space-y-4">
            <p className="text-xs text-slate-600">
              Are you sure you want to {selectedUser.active ? 'suspend' : 'reactivate'} the account for <strong>{selectedUser.fullName}</strong> ({selectedUser.email})?
            </p>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Audit Log Reason</label>
              <input
                type="text"
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        )}
      </ConfirmationModal>
    </div>
  );
};
