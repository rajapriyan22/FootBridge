import React, { useState, useEffect } from 'react';
import { 
  Users, UserCheck, UserX, ShieldCheck, 
  Clock, Phone, Mail, CheckCircle2, AlertCircle 
} from 'lucide-react';
import api from '../../../services/api';
import { StatusBadge } from '../../../components/common/StatusBadge';

export const NgoCollectorsView = () => {
  const [collectors, setCollectors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewLoading, setReviewLoading] = useState(false);

  const fetchCollectors = async () => {
    try {
      const res = await api.get('/collectors/my-ngo-collectors');
      if (res.data?.data) {
        setCollectors(res.data.data);
      }
    } catch (err) {
      console.warn('Error loading NGO collectors:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollectors();
  }, []);

  const handleReview = async (profileId, status, notes) => {
    setReviewLoading(true);
    try {
      await api.post('/collectors/review', {
        collectorProfileId: profileId,
        status,
        notes,
      });
      fetchCollectors();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update collector status');
    } finally {
      setReviewLoading(false);
    }
  };

  const pending = collectors.filter((c) => c.status === 'PENDING');
  const active = collectors.filter((c) => c.status === 'APPROVED' || c.status === 'VERIFIED');

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Authorized Collectors & Volunteers
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Section 10: Manage and verify authorized logistics drivers for food collections.
          </p>
        </div>
      </div>

      {/* Pending Affiliation Requests */}
      <div className="space-y-4">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-700">
          Pending Volunteer Affiliations ({pending.length})
        </h2>

        {pending.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center border border-slate-200 text-slate-400">
            <UserCheck className="w-8 h-8 mx-auto mb-2 opacity-30 text-emerald-600" />
            <p className="text-xs font-semibold text-slate-600">All collector affiliation requests have been processed.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pending.map((c) => (
              <div key={c.id} className="bg-white p-5 rounded-2xl border border-amber-200/80 shadow-xs space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{c.fullName}</h3>
                    <p className="text-xs text-slate-500">{c.email}</p>
                    <p className="text-xs font-semibold text-indigo-600 mt-0.5">{c.designation || 'Volunteer'}</p>
                  </div>
                  <StatusBadge status={c.status} />
                </div>

                <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1 text-slate-600 border border-slate-100">
                  <p><strong>Phone:</strong> {c.phone}</p>
                  <p><strong>ID Proof:</strong> {c.idProofType} ({c.idProofNumber})</p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    disabled={reviewLoading}
                    onClick={() => handleReview(c.id, 'REJECTED', 'ID documentation incomplete')}
                    className="px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-lg transition"
                  >
                    Reject
                  </button>
                  <button
                    disabled={reviewLoading}
                    onClick={() => handleReview(c.id, 'APPROVED', 'Approved by NGO logistics coordinator')}
                    className="px-4 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition"
                  >
                    Approve for Pickups
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active Collectors Directory */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 space-y-4">
        <h3 className="font-bold text-slate-900 text-sm">Active Authorized Volunteers & Staff ({active.length})</h3>

        {active.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm font-semibold text-slate-600">No active collectors yet</p>
            <p className="text-xs text-slate-400 mt-1">Approve pending applications above to enable pickup assignments.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {active.map((c) => (
              <div key={c.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm">
                    {c.fullName?.charAt(0) || 'V'}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-800">{c.fullName}</h4>
                    <p className="text-xs text-slate-500">{c.email} · {c.phone}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {c.designation} · {c.idProofType} ({c.idProofNumber})
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={c.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
