import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Utensils, PlusCircle, Search, Filter, 
  XCircle, KeyRound, Building2, User, Clock, CheckCircle2 
} from 'lucide-react';
import api from '../../../services/api';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { ConfirmationModal } from '../../../components/common/ConfirmationModal';

export const ProviderDonationsView = () => {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  // Cancel Modal state
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelLoading, setCancelLoading] = useState(false);

  const fetchDonations = async () => {
    try {
      const res = await api.get('/donations/my-donations');
      if (res.data?.data) {
        setDonations(res.data.data);
      }
    } catch (err) {
      console.warn('Error loading donations:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonations();
  }, []);

  const handleOpenCancel = (d) => {
    setSelectedDonation(d);
    setCancelReason('Food quality safety concern or kitchen operational change');
    setCancelModalOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (!selectedDonation) return;
    setCancelLoading(true);
    try {
      await api.post(`/donations/${selectedDonation.id}/cancel`, { reason: cancelReason });
      setCancelModalOpen(false);
      fetchDonations();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not cancel donation');
    } finally {
      setCancelLoading(false);
    }
  };

  const filtered = donations.filter((d) => {
    const matchesSearch = d.foodName.toLowerCase().includes(search.toLowerCase()) ||
                          (d.claimingNgoName && d.claimingNgoName.toLowerCase().includes(search.toLowerCase()));
    if (!matchesSearch) return false;
    if (statusFilter === 'ALL') return true;
    if (statusFilter === 'ACTIVE') return d.status === 'AVAILABLE' || d.status === 'CLAIMED' || d.status === 'PICKUP_ASSIGNED';
    return d.status === statusFilter;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">My Surplus Donations</h1>
          <p className="text-xs text-slate-500 mt-1">Track the full lifecycle of your food surplus listings.</p>
        </div>
        <Link
          to="/dashboard/provider/create"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition"
        >
          <PlusCircle className="w-4 h-4" />
          Create Donation
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by food name or NGO..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {['ALL', 'AVAILABLE', 'CLAIMED', 'PICKUP_ASSIGNED', 'COLLECTED', 'DELIVERED', 'CANCELLED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex-shrink-0 ${
                statusFilter === st
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {st === 'ALL' ? 'All' : st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Listings */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center border border-slate-200 text-slate-400">
          <Utensils className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <h4 className="font-bold text-slate-800 text-sm">No donations match your filter</h4>
          <p className="text-xs text-slate-400 mt-1">Try switching tabs or clear your search keyword.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((d) => (
            <div key={d.id} className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-400">#{d.id}</span>
                    <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                      {d.category?.replace('_', ' ')}
                    </span>
                  </div>
                  <StatusBadge status={d.status} />
                </div>

                <h3 className="font-bold text-slate-800 text-base">{d.foodName}</h3>
                <p className="text-sm font-extrabold text-emerald-600 mt-0.5">
                  {d.quantity} {d.unit}
                </p>

                <div className="mt-3 space-y-1.5 text-xs text-slate-600 border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Pickup Deadline: {new Date(d.pickupDeadline).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                  </div>

                  {d.claimingNgoName && (
                    <div className="flex items-center gap-2 font-medium text-slate-700">
                      <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Claimed by: {d.claimingNgoName}</span>
                    </div>
                  )}

                  {d.assignedCollectorName && (
                    <div className="flex items-center gap-2 font-medium text-indigo-700 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">
                      <User className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Assigned Collector: {d.assignedCollectorName} ({d.assignedCollectorPhone || 'Verified'})</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                {d.status === 'PICKUP_ASSIGNED' && (
                  <Link
                    to="/dashboard/provider/handover"
                    className="text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 px-3 py-1.5 rounded-xl transition shadow-xs flex items-center gap-1.5"
                  >
                    <KeyRound className="w-3.5 h-3.5" /> Verify Handover OTP
                  </Link>
                )}

                {(d.status === 'AVAILABLE' || d.status === 'CLAIMED') && (
                  <button
                    onClick={() => handleOpenCancel(d)}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-3 py-1.5 rounded-lg transition ml-auto"
                  >
                    Cancel Listing
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      <ConfirmationModal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        onConfirm={handleConfirmCancel}
        title="Cancel Donation"
        confirmText="Confirm Cancellation"
        confirmVariant="rose"
        loading={cancelLoading}
      >
        <p className="text-xs text-slate-600 mb-3">
          Are you sure you want to cancel the surplus donation for <strong>{selectedDonation?.foodName}</strong>?
          If an NGO has claimed this item, they will receive an immediate cancellation alert.
        </p>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Reason for cancellation</label>
          <input
            type="text"
            required
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-rose-500 focus:outline-none"
          />
        </div>
      </ConfirmationModal>
    </div>
  );
};
