import React, { useState, useEffect } from 'react';
import { 
  Building2, Truck, ShieldCheck, CheckCircle2, 
  Clock, XCircle, ArrowRight, AlertCircle, UserCheck 
} from 'lucide-react';
import api from '../../../services/api';
import { ClaimCard } from '../../../components/cards/ClaimCard';
import { ConfirmationModal } from '../../../components/common/ConfirmationModal';

export const NgoClaimsView = () => {
  const [claims, setClaims] = useState([]);
  const [collectors, setCollectors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ACTIVE');

  // Assign Collector Modal state
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [selectedCollectorId, setSelectedCollectorId] = useState('');
  const [assignNotes, setAssignNotes] = useState('');
  const [assignLoading, setAssignLoading] = useState(false);

  // Confirm Receipt Modal state
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [receiptNotes, setReceiptNotes] = useState('Food inspected and verified safe. Wholesome condition.');
  const [receiptLoading, setReceiptLoading] = useState(false);

  // Cancel Modal
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('Logistics constraint');
  const [cancelLoading, setCancelLoading] = useState(false);

  const fetchClaims = async () => {
    try {
      const res = await api.get('/claims/my-claims');
      if (res.data?.data) {
        setClaims(res.data.data);
      }
    } catch (err) {
      console.warn('Error fetching NGO claims:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchCollectors = async () => {
    try {
      const res = await api.get('/collectors/my-ngo-approved-collectors');
      if (res.data?.data) {
        setCollectors(res.data.data);
        if (res.data.data.length > 0) {
          setSelectedCollectorId(res.data.data[0].userId);
        }
      }
    } catch (err) {
      console.warn('Error fetching approved collectors:', err.message);
    }
  };

  useEffect(() => {
    fetchClaims();
    fetchCollectors();
  }, []);

  const handleOpenAssign = (claim) => {
    setSelectedClaim(claim);
    setAssignNotes('Priority collection before deadline');
    setAssignModalOpen(true);
  };

  const handleConfirmAssign = async () => {
    if (!selectedClaim || !selectedCollectorId) return;
    setAssignLoading(true);
    try {
      await api.post('/pickups/assign', {
        claimId: selectedClaim.id,
        collectorUserId: Number(selectedCollectorId),
        notes: assignNotes,
      });
      setAssignModalOpen(false);
      fetchClaims();
      alert('Collector assigned successfully! Handover OTP has been generated for pickup.');
    } catch (err) {
      alert(err.response?.data?.message || 'Could not assign collector');
    } finally {
      setAssignLoading(false);
    }
  };

  const handleOpenReceipt = (claim) => {
    setSelectedClaim(claim);
    setReceiptModalOpen(true);
  };

  const handleConfirmReceipt = async () => {
    if (!selectedClaim) return;
    setReceiptLoading(true);
    try {
      await api.post('/pickups/confirm-delivery', {
        pickupAssignmentId: selectedClaim.pickupAssignmentId,
        quantityDelivered: selectedClaim.quantity,
        conditionNotes: receiptNotes,
      });
      setReceiptModalOpen(false);
      fetchClaims();
      alert('Delivery confirmed! Wholesome food received and impact records updated.');
    } catch (err) {
      alert(err.response?.data?.message || 'Could not confirm delivery');
    } finally {
      setReceiptLoading(false);
    }
  };

  const handleOpenCancel = (claim) => {
    setSelectedClaim(claim);
    setCancelModalOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (!selectedClaim) return;
    setCancelLoading(true);
    try {
      await api.post(`/claims/${selectedClaim.id}/cancel`, { reason: cancelReason });
      setCancelModalOpen(false);
      fetchClaims();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not cancel claim');
    } finally {
      setCancelLoading(false);
    }
  };

  const filtered = claims.filter((c) => {
    if (activeTab === 'ACTIVE') return c.status === 'ACTIVE';
    if (activeTab === 'COMPLETED') return c.status === 'COMPLETED';
    return true;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Claimed Surplus & Logistics</h1>
          <p className="text-xs text-slate-500 mt-1">Assign authorized collectors and confirm final meal receipt.</p>
        </div>

        <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-xl">
          <button
            onClick={() => setActiveTab('ACTIVE')}
            className={`px-4 py-1.5 text-xs font-bold rounded-lg transition ${
              activeTab === 'ACTIVE' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
            }`}
          >
            Active Pipeline ({claims.filter((c) => c.status === 'ACTIVE').length})
          </button>
          <button
            onClick={() => setActiveTab('COMPLETED')}
            className={`px-4 py-1.5 text-xs font-bold rounded-lg transition ${
              activeTab === 'COMPLETED' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
            }`}
          >
            Completed ({claims.filter((c) => c.status === 'COMPLETED').length})
          </button>
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center border border-slate-200 text-slate-400">
          <Building2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <h4 className="font-bold text-slate-800 text-sm">No claims in this category</h4>
          <p className="text-xs text-slate-400 mt-1">Claim surplus meals from the Browse page to dispatch food rescue tasks.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((claim) => (
            <ClaimCard
              key={claim.id}
              claim={claim}
              onAssignCollector={handleOpenAssign}
              onConfirmReceipt={handleOpenReceipt}
              onCancelClaim={handleOpenCancel}
            />
          ))}
        </div>
      )}

      {/* Assign Collector Modal */}
      <ConfirmationModal
        isOpen={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        onConfirm={handleConfirmAssign}
        title="Assign Authorized Collector"
        confirmText="Confirm Assignment & Generate OTP"
        confirmVariant="emerald"
        loading={assignLoading}
      >
        {selectedClaim && (
          <div className="space-y-4">
            <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1 border border-slate-100">
              <span className="font-bold text-slate-800">{selectedClaim.foodName}</span>
              <p className="text-slate-500">From: {selectedClaim.providerOrgName} ({selectedClaim.pickupAddress})</p>
            </div>

            {collectors.length === 0 ? (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 space-y-2">
                <p className="font-bold">No approved collectors available.</p>
                <p>Volunteers must register and be approved by your NGO before they can collect food.</p>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Select Collector / Volunteer</label>
                <select
                  value={selectedCollectorId}
                  onChange={(e) => setSelectedCollectorId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  {collectors.map((c) => (
                    <option key={c.userId} value={c.userId}>
                      {c.fullName} ({c.designation || 'Volunteer'}) · {c.phone}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Assignment Instructions</label>
              <input
                type="text"
                value={assignNotes}
                onChange={(e) => setAssignNotes(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        )}
      </ConfirmationModal>

      {/* Confirm Delivery Receipt Modal */}
      <ConfirmationModal
        isOpen={receiptModalOpen}
        onClose={() => setReceiptModalOpen(false)}
        onConfirm={handleConfirmReceipt}
        title="Confirm Safe Delivery Receipt"
        confirmText="Confirm Received & Complete"
        confirmVariant="emerald"
        loading={receiptLoading}
      >
        {selectedClaim && (
          <div className="space-y-4">
            <p className="text-xs text-slate-600">
              Verify that the food containers have arrived safely at your facility from {selectedClaim.providerOrgName}.
            </p>

            <div className="p-3 bg-emerald-50 rounded-xl text-xs text-emerald-800 space-y-1 border border-emerald-200">
              <span className="font-bold">Claimed Quantity: {selectedClaim.quantity} {selectedClaim.unit}</span>
              <p>Marking this confirmed will finalize the donation lifecycle and update public impact analytics.</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Food Condition Notes</label>
              <input
                type="text"
                value={receiptNotes}
                onChange={(e) => setReceiptNotes(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        )}
      </ConfirmationModal>

      {/* Cancel Modal */}
      <ConfirmationModal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        onConfirm={handleConfirmCancel}
        title="Cancel Food Claim"
        confirmText="Cancel Claim"
        confirmVariant="rose"
        loading={cancelLoading}
      >
        <p className="text-xs text-slate-600 mb-2">
          Cancelling will return this food listing back to AVAILABLE so other recipient organizations can rescue it.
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
