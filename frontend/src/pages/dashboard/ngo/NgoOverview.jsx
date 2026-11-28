import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Building2, Utensils, Truck, ShieldCheck, 
  Clock, AlertTriangle, ArrowRight, CheckCircle2, Heart 
} from 'lucide-react';
import api from '../../../services/api';
import { useAuth } from '../../../context/AuthContext';
import { StatusBadge } from '../../../components/common/StatusBadge';

export const NgoOverview = () => {
  const { user } = useAuth();
  const [claims, setClaims] = useState([]);
  const [org, setOrg] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [claimsRes, orgRes] = await Promise.allSettled([
          api.get('/claims/my-claims'),
          api.get('/organizations/me'),
        ]);

        if (claimsRes.status === 'fulfilled' && claimsRes.value.data?.data) {
          setClaims(claimsRes.value.data.data);
        }
        if (orgRes.status === 'fulfilled' && orgRes.value.data?.data) {
          setOrg(orgRes.value.data.data);
        }
      } catch (err) {
        console.warn('Error loading NGO dashboard:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const activeClaims = claims.filter((c) => c.status === 'ACTIVE');
  const completedClaims = claims.filter((c) => c.status === 'COMPLETED');
  const totalDeliveredKg = completedClaims.reduce((sum, c) => sum + (c.quantity || 0), 0);

  const isVerified = org?.verificationStatus === 'VERIFIED';
  const isPending = org?.verificationStatus === 'PENDING_VERIFICATION';

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">NGO Relief Workspace</h1>
            {org?.verificationStatus && (
              <StatusBadge status={org.verificationStatus} />
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {org?.name || 'Community Organization'} · Serving {org?.beneficiaryCapacity || 100}+ beneficiaries
          </p>
        </div>
        <Link
          to="/dashboard/ngo/browse"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition"
        >
          <Utensils className="w-4 h-4" />
          Browse Available Surplus
        </Link>
      </div>

      {/* Verification Notice */}
      {!isVerified && (
        <div className={`p-5 rounded-3xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs ${
          isPending 
            ? 'bg-amber-50/80 border-amber-200 text-amber-900' 
            : 'bg-rose-50/80 border-rose-200 text-rose-900'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-2xl ${isPending ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'}`}>
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-sm">
                {isPending ? 'Organization Verification In Progress' : 'Verification Action Required'}
              </h3>
              <p className="text-xs opacity-90 mt-0.5">
                {org?.verificationNotes || 'Our platform administrators are reviewing your submitted registration certificate. You can claim food once approved.'}
              </p>
            </div>
          </div>
          <Link
            to="/dashboard/ngo/verification"
            className="px-4 py-2 bg-slate-900 text-white font-bold text-xs rounded-xl hover:bg-slate-800 transition flex-shrink-0"
          >
            Check Status →
          </Link>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Claims</span>
          <p className="text-3xl font-extrabold text-indigo-600 mt-1">{activeClaims.length}</p>
          <span className="text-[11px] text-slate-500">In pickup/delivery process</span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Rescued Food</span>
          <p className="text-3xl font-extrabold text-emerald-600 mt-1">{totalDeliveredKg} <span className="text-xs font-normal">KG</span></p>
          <span className="text-[11px] text-slate-500">From completed claims</span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-teal-600 uppercase tracking-wider">Completed Deliveries</span>
          <p className="text-3xl font-extrabold text-teal-600 mt-1">{completedClaims.length}</p>
          <span className="text-[11px] text-slate-500">Safely received at kitchen</span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-amber-600 uppercase tracking-wider">Beneficiary Capacity</span>
          <p className="text-3xl font-extrabold text-slate-900 mt-1">{org?.beneficiaryCapacity || 250}</p>
          <span className="text-[11px] text-slate-500">People served daily</span>
        </div>
      </div>

      {/* Active Claims List */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="font-bold text-slate-900 text-sm">Active Claim Pipeline</h3>
          <Link to="/dashboard/ngo/claims" className="text-xs font-bold text-emerald-600 hover:underline">
            Manage All Claims →
          </Link>
        </div>

        {activeClaims.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Building2 className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm font-semibold text-slate-600">No active claims in progress</p>
            <p className="text-xs text-slate-400 mt-1">Browse available surplus food listings to claim meals for your community.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {activeClaims.map((c) => (
              <div key={c.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="font-bold text-sm text-slate-800">{c.foodName}</h4>
                  <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                    <span className="font-bold text-emerald-600">{c.quantity} {c.unit}</span>
                    <span>·</span>
                    <span>Donor: {c.providerOrgName}</span>
                    <span>·</span>
                    <span>Deadline: {new Date(c.pickupDeadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={c.donationStatus || c.status} />
                  <Link
                    to="/dashboard/ngo/claims"
                    className="text-xs font-bold text-indigo-600 hover:underline"
                  >
                    View Task →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
