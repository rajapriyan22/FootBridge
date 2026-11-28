import React, { useState, useEffect } from 'react';
import { 
  KeyRound, ShieldCheck, Truck, User, 
  Building2, AlertCircle, CheckCircle2, ArrowRight, Clock 
} from 'lucide-react';
import api from '../../../services/api';
import { StatusBadge } from '../../../components/common/StatusBadge';

export const ProviderHandoverView = () => {
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [otpInputs, setOtpInputs] = useState({});
  const [submittingId, setSubmittingId] = useState(null);
  const [feedback, setFeedback] = useState({});

  const fetchPickups = async () => {
    try {
      const res = await api.get('/pickups/provider-pickups');
      if (res.data?.data) {
        setPickups(res.data.data);
      }
    } catch (err) {
      console.warn('Error fetching provider pickups:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPickups();
  }, []);

  const handleOtpChange = (pickupId, value) => {
    // Only numeric, max 6 chars
    const numeric = value.replace(/\D/g, '').slice(0, 6);
    setOtpInputs((prev) => ({ ...prev, [pickupId]: numeric }));
  };

  const handleVerifyOtp = async (pickup) => {
    const code = otpInputs[pickup.id];
    if (!code || code.length !== 6) {
      setFeedback((prev) => ({ ...prev, [pickup.id]: { error: 'Please enter the full 6-digit OTP code' } }));
      return;
    }

    setSubmittingId(pickup.id);
    setFeedback((prev) => ({ ...prev, [pickup.id]: null }));

    try {
      const res = await api.post('/pickups/verify-otp', {
        pickupAssignmentId: pickup.id,
        otpCode: code,
      });

      setFeedback((prev) => ({
        ...prev,
        [pickup.id]: { success: 'OTP Verified Successfully! Food has been securely handed over.' },
      }));

      // Refresh list
      setTimeout(() => {
        fetchPickups();
      }, 1500);
    } catch (err) {
      setFeedback((prev) => ({
        ...prev,
        [pickup.id]: { error: err.response?.data?.message || 'OTP verification failed. Check code.' },
      }));
    } finally {
      setSubmittingId(null);
    }
  };

  const pendingPickups = pickups.filter((p) => p.status === 'ASSIGNED' || p.status === 'ACCEPTED' || p.status === 'IN_TRANSIT');
  const pastPickups = pickups.filter((p) => p.status === 'COLLECTED' || p.status === 'DELIVERED');

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Banner */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-amber-100 text-amber-700 rounded-2xl">
            <KeyRound className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Pickup Handover & OTP Verification
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Strictly verify the collector's identity and 6-digit OTP before releasing surplus food.
            </p>
          </div>
        </div>
      </div>

      {/* Pending Handover List */}
      <div className="space-y-4">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-700">
          Awaiting Handover Verification ({pendingPickups.length})
        </h2>

        {pendingPickups.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 text-slate-400">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2 opacity-60" />
            <h4 className="font-bold text-slate-800 text-sm">No Pickups Awaiting Verification</h4>
            <p className="text-xs text-slate-400 mt-1">When an NGO assigns a collector to your food, it will appear here for OTP check.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingPickups.map((p) => (
              <div key={p.id} className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
                  <div>
                    <span className="text-xs font-bold text-slate-400">Task #{p.id}</span>
                    <h3 className="font-bold text-slate-900 text-lg">{p.foodName}</h3>
                    <p className="text-xs font-bold text-emerald-600 mt-0.5">{p.quantity} {p.unit}</p>
                  </div>
                  <StatusBadge status={p.status} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Collector Identity Card */}
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-indigo-600" />
                      Collector Identification
                    </span>

                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-700 font-extrabold flex items-center justify-center text-lg">
                        {p.collectorName?.charAt(0) || 'C'}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-900">{p.collectorName}</h4>
                        <p className="text-xs text-slate-500">{p.collectorPhone || 'Verified Contact'}</p>
                        <p className="text-xs text-indigo-600 font-semibold mt-0.5">
                          {p.collectorDesignation || 'Authorized Volunteer'} · {p.ngoOrgName}
                        </p>
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-500 bg-white p-2.5 rounded-xl border border-slate-200/60">
                      Check collector's identity before handing over food containers.
                    </div>
                  </div>

                  {/* OTP Verification Input Form */}
                  <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-200/80 flex flex-col justify-between space-y-4">
                    <div>
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                        <KeyRound className="w-3.5 h-3.5 text-emerald-600" />
                        Enter Collector's 6-Digit OTP
                      </span>
                      <p className="text-xs text-slate-600 mt-1">
                        Ask the collector for their OTP code displayed on their mobile screen.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <input
                        type="text"
                        maxLength="6"
                        placeholder="••••••"
                        value={otpInputs[p.id] || ''}
                        onChange={(e) => handleOtpChange(p.id, e.target.value)}
                        className="w-full text-center tracking-widest text-2xl font-mono font-extrabold py-2.5 bg-white border-2 border-emerald-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />

                      {feedback[p.id]?.error && (
                        <p className="text-xs font-semibold text-rose-600 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" /> {feedback[p.id].error}
                        </p>
                      )}

                      {feedback[p.id]?.success && (
                        <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" /> {feedback[p.id].success}
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={() => handleVerifyOtp(p)}
                        disabled={submittingId === p.id}
                        className={`w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-2 ${
                          submittingId === p.id ? 'opacity-70 cursor-not-allowed' : ''
                        }`}
                      >
                        {submittingId === p.id ? 'Verifying OTP...' : 'Verify OTP & Authorize Handover'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Completed Handovers History */}
      {pastPickups.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 space-y-4">
          <h3 className="font-bold text-slate-800 text-sm">Completed Handovers History</h3>
          <div className="divide-y divide-slate-100 text-xs">
            {pastPickups.map((p) => (
              <div key={p.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-slate-800">{p.foodName}</span> ({p.quantity} {p.unit})
                  <p className="text-slate-500 text-[11px] mt-0.5">
                    Collector: {p.collectorName} · Recipient: {p.ngoOrgName}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400">
                    Collected at: {p.collectedAt ? new Date(p.collectedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Verified'}
                  </span>
                  <StatusBadge status={p.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
