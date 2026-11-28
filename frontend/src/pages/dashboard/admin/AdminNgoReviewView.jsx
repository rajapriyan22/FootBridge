import React, { useState, useEffect } from 'react';
import { 
  Building2, ShieldCheck, ShieldAlert, AlertTriangle, 
  CheckCircle2, Clock, FileText, ArrowRight 
} from 'lucide-react';
import api from '../../../services/api';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { ConfirmationModal } from '../../../components/common/ConfirmationModal';

export const AdminNgoReviewView = () => {
  const [ngos, setNgos] = useState([]);
  const [loading, setLoading] = useState(true);

  // Review modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedNgo, setSelectedNgo] = useState(null);
  const [reviewStatus, setReviewStatus] = useState('VERIFIED');
  const [reviewNotes, setReviewNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchNgos = async () => {
    try {
      const res = await api.get('/admin/pending-ngos');
      if (res.data?.data) {
        setNgos(res.data.data);
      }
    } catch (err) {
      console.warn('Error loading pending NGOs:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNgos();
  }, []);

  const handleOpenReview = (ngo) => {
    setSelectedNgo(ngo);
    setReviewStatus('VERIFIED');
    setReviewNotes('Official registration certificates and sanitary standards verified.');
    setModalOpen(true);
  };

  const handleConfirmReview = async () => {
    if (!selectedNgo) return;
    setSubmitting(true);
    try {
      await api.post('/admin/ngo/review', {
        organizationId: selectedNgo.id,
        status: reviewStatus,
        notes: reviewNotes,
      });
      setModalOpen(false);
      fetchNgos();
      alert(`NGO verification updated to ${reviewStatus}`);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update verification');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">NGO Verification Queue</h1>
          <p className="text-xs text-slate-500 mt-1">Section 8: Review submitted legal certificates and authorize organizations.</p>
        </div>
      </div>

      {ngos.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center border border-slate-200 text-slate-400">
          <ShieldCheck className="w-12 h-12 mx-auto mb-3 opacity-30 text-emerald-600" />
          <h4 className="font-bold text-slate-800 text-sm">No Pending NGO Verifications</h4>
          <p className="text-xs text-slate-400 mt-1">All registered charitable entities have been assessed.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {ngos.map((ngo) => (
            <div key={ngo.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">{ngo.name}</h3>
                    <p className="text-xs text-slate-500">
                      Representative: {ngo.userName} ({ngo.userEmail}) · {ngo.contactPhone}
                    </p>
                  </div>
                </div>
                <StatusBadge status={ngo.verificationStatus} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div>
                  <span className="text-slate-400 block font-medium">Registration Number:</span>
                  <span className="font-bold text-slate-800">{ngo.regNumber || 'Not submitted'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Beneficiary Capacity:</span>
                  <span className="font-bold text-slate-800">{ngo.beneficiaryCapacity || 100} people</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Address & City:</span>
                  <span className="font-bold text-slate-800">{ngo.address}</span>
                </div>
              </div>

              <div className="p-3 bg-white rounded-xl border border-slate-200/80 text-xs text-slate-600">
                <span className="font-bold text-slate-800 block mb-0.5">Submitted Documentation Proof:</span>
                <p className="font-mono text-[11px] text-slate-500">{ngo.supportingDocs || 'No documentation provided'}</p>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => handleOpenReview(ngo)}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition"
                >
                  Conduct Verification Assessment →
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
        title="NGO Verification Assessment"
        confirmText="Submit Official Decision"
        confirmVariant={reviewStatus === 'VERIFIED' ? 'emerald' : reviewStatus === 'REJECTED' ? 'rose' : 'amber'}
        loading={submitting}
      >
        {selectedNgo && (
          <div className="space-y-4">
            <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
              <span className="font-bold text-slate-800">{selectedNgo.name}</span>
              <p className="text-slate-500">{selectedNgo.regNumber}</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Verification Decision</label>
              <select
                value={reviewStatus}
                onChange={(e) => setReviewStatus(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                <option value="VERIFIED">VERIFIED — Authorize full donation claiming</option>
                <option value="NEEDS_CORRECTION">NEEDS_CORRECTION — Request updated documentation</option>
                <option value="REJECTED">REJECTED — Application does not meet criteria</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Review Assessment Notes</label>
              <textarea
                rows="3"
                required
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="Reason or feedback provided to the NGO..."
              />
            </div>
          </div>
        )}
      </ConfirmationModal>
    </div>
  );
};
