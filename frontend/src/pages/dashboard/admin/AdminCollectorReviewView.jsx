import React, { useState, useEffect } from 'react';
import { 
  Users, UserCheck, ShieldCheck, 
  Clock, AlertCircle, ArrowRight 
} from 'lucide-react';
import api from '../../../services/api';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { ConfirmationModal } from '../../../components/common/ConfirmationModal';

export const AdminCollectorReviewView = () => {
  const [collectors, setCollectors] = useState([]);
  const [loading, setLoading] = useState(true);

  // Review modal
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCollector, setSelectedCollector] = useState(null);
  const [status, setStatus] = useState('VERIFIED');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchCollectors = async () => {
    try {
      const res = await api.get('/admin/pending-collectors');
      if (res.data?.data) {
        setCollectors(res.data.data);
      }
    } catch (err) {
      console.warn('Error loading pending collectors:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollectors();
  }, []);

  const handleOpenReview = (collector) => {
    setSelectedCollector(collector);
    setStatus('VERIFIED');
    setNotes('Platform background and driver identification verified.');
    setModalOpen(true);
  };

  const handleConfirmReview = async () => {
    if (!selectedCollector) return;
    setSubmitting(true);
    try {
      await api.post('/admin/collector/review', {
        collectorProfileId: selectedCollector.id,
        status,
        notes,
      });
      setModalOpen(false);
      fetchCollectors();
      alert(`Collector status updated to ${status}`);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update collector status');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Collector Verification Queue</h1>
        <p className="text-xs text-slate-500 mt-1">Section 10: Verify authorized logistics volunteers and vehicle drivers.</p>
      </div>

      {collectors.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center border border-slate-200 text-slate-400">
          <UserCheck className="w-12 h-12 mx-auto mb-3 opacity-30 text-emerald-600" />
          <h4 className="font-bold text-slate-800 text-sm">No Pending Collector Applications</h4>
          <p className="text-xs text-slate-400 mt-1">All registered collectors have been reviewed.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {collectors.map((c) => (
            <div key={c.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">{c.fullName}</h3>
                  <p className="text-xs text-slate-500">{c.email} · {c.phone}</p>
                  <p className="text-xs font-semibold text-indigo-600 mt-1">
                    Affiliated NGO: {c.organizationName || 'Pending Affiliation'}
                  </p>
                </div>
                <StatusBadge status={c.status} />
              </div>

              <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1 text-slate-600 border border-slate-100">
                <p><strong>Designation:</strong> {c.designation || 'Volunteer'}</p>
                <p><strong>Identity Proof:</strong> {c.idProofType} ({c.idProofNumber})</p>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => handleOpenReview(c)}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-xs transition"
                >
                  Verify Collector →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Review Modal */}
      <ConfirmationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirmReview}
        title="Collector Verification Decision"
        confirmText="Confirm Status Update"
        confirmVariant={status === 'VERIFIED' ? 'emerald' : 'rose'}
        loading={submitting}
      >
        {selectedCollector && (
          <div className="space-y-4">
            <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
              <span className="font-bold text-slate-800">{selectedCollector.fullName}</span>
              <p className="text-slate-500">Affiliation: {selectedCollector.organizationName}</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Status Decision</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                <option value="VERIFIED">VERIFIED — Official platform authorized collector</option>
                <option value="APPROVED">APPROVED — Approved for basic pickups</option>
                <option value="REJECTED">REJECTED — Identity not verified</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Administrative Notes</label>
              <input
                type="text"
                required
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        )}
      </ConfirmationModal>
    </div>
  );
};
