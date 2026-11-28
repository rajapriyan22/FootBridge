import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, AlertTriangle, FileText, CheckCircle2, 
  Building2, Upload, ArrowRight 
} from 'lucide-react';
import api from '../../../services/api';
import { StatusBadge } from '../../../components/common/StatusBadge';

export const NgoVerificationView = () => {
  const [org, setOrg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [docsText, setDocsText] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchOrg = async () => {
    try {
      const res = await api.get('/organizations/me');
      if (res.data?.data) {
        setOrg(res.data.data);
        setDocsText(res.data.data.supportingDocs || '');
      }
    } catch (err) {
      console.warn('Error fetching organization:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrg();
  }, []);

  const handleUpdateDocs = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/organizations/me', {
        supportingDocs: docsText,
      });
      alert('Verification documents updated. Status reset to PENDING_VERIFICATION for admin review.');
      setEditing(false);
      fetchOrg();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not update documents');
    } finally {
      setSaving(false);
    }
  };

  if (!org) return null;

  const isVerified = org.verificationStatus === 'VERIFIED';
  const isPending = org.verificationStatus === 'PENDING_VERIFICATION';
  const needsCorrection = org.verificationStatus === 'NEEDS_CORRECTION';

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Organization Verification Status</h1>
            <StatusBadge status={org.verificationStatus} />
          </div>
          <p className="text-xs text-slate-500 mt-1">Section 8: Compliance and verified charity documentation.</p>
        </div>
      </div>

      {/* Main Status Display Card */}
      <div className={`p-8 rounded-3xl border shadow-xs space-y-6 ${
        isVerified 
          ? 'bg-gradient-to-br from-emerald-50/60 to-white border-emerald-200' 
          : needsCorrection
          ? 'bg-gradient-to-br from-orange-50/60 to-white border-orange-200'
          : 'bg-gradient-to-br from-amber-50/60 to-white border-amber-200'
      }`}>
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
            isVerified ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
          }`}>
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">{org.name}</h2>
            <p className="text-xs text-slate-500">Registration / Trust #: {org.regNumber || 'Pending Submission'}</p>
          </div>
        </div>

        {/* Verification notes from Admin */}
        <div className="p-4 bg-white/90 rounded-2xl border border-slate-200/80 space-y-1.5 text-xs text-slate-700">
          <span className="font-bold text-slate-900 block">Platform Review Assessment:</span>
          <p className="leading-relaxed">
            {org.verificationNotes || 'Your registration documents are in the administrative review queue. FoodBridge Trust verifies all entities according to Section 8 standards.'}
          </p>
          {org.verifiedAt && (
            <p className="text-[11px] text-emerald-600 font-semibold pt-1">
              ✓ Verified officially on {new Date(org.verifiedAt).toLocaleDateString()}
            </p>
          )}
        </div>

        {/* Supporting Documents Section */}
        <div className="space-y-3 pt-2">
          <h3 className="text-sm font-bold text-slate-800">Submitted Documentation References</h3>
          {editing ? (
            <form onSubmit={handleUpdateDocs} className="space-y-3">
              <textarea
                rows="4"
                required
                value={docsText}
                onChange={(e) => setDocsText(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="Enter registration certificate numbers, 80G validity, or cloud document links..."
              />
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl"
                >
                  {saving ? 'Saving...' : 'Submit Updated Documents'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="flex items-start justify-between bg-white p-4 rounded-2xl border border-slate-200 text-xs">
              <p className="text-slate-600 font-mono text-[11px]">{org.supportingDocs || 'No documentation uploaded'}</p>
              {!isVerified && (
                <button
                  onClick={() => setEditing(true)}
                  className="text-xs font-bold text-emerald-600 hover:underline flex-shrink-0 ml-4"
                >
                  Edit / Re-submit →
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
