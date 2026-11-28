import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  PlusCircle, Utensils, Clock, CheckCircle2, 
  KeyRound, AlertCircle, ArrowRight, TrendingUp 
} from 'lucide-react';
import api from '../../../services/api';
import { StatusBadge } from '../../../components/common/StatusBadge';

export const ProviderOverview = () => {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDonations = async () => {
      try {
        const res = await api.get('/donations/my-donations');
        if (res.data?.data) {
          setDonations(res.data.data);
        }
      } catch (err) {
        console.warn('Error fetching provider donations:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDonations();
  }, []);

  const total = donations.length;
  const available = donations.filter((d) => d.status === 'AVAILABLE').length;
  const claimed = donations.filter((d) => d.status === 'CLAIMED' || d.status === 'PICKUP_ASSIGNED').length;
  const delivered = donations.filter((d) => d.status === 'DELIVERED').length;
  const pendingHandover = donations.filter((d) => d.status === 'PICKUP_ASSIGNED');

  const totalWeight = donations
    .filter((d) => d.status === 'DELIVERED')
    .reduce((sum, d) => sum + (d.quantity || 0), 0);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Food Provider Dashboard</h1>
          <p className="text-xs text-slate-500 mt-1">Manage surplus food publications, claims, and verified OTP handovers.</p>
        </div>
        <Link
          to="/dashboard/provider/create"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition"
        >
          <PlusCircle className="w-4 h-4" />
          Create New Donation
        </Link>
      </div>

      {/* Pending Handover Alert if applicable */}
      {pendingHandover.length > 0 && (
        <div className="p-5 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-100 text-amber-700 rounded-2xl">
              <KeyRound className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="font-bold text-amber-900 text-sm">
                {pendingHandover.length} Collector Pickup Ready for Handover
              </h3>
              <p className="text-xs text-amber-800/80 mt-0.5">
                Collector has been assigned by the claiming NGO. Verify their 6-digit OTP when they arrive at your kitchen.
              </p>
            </div>
          </div>
          <Link
            to="/dashboard/provider/handover"
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl transition shadow-xs flex-shrink-0"
          >
            Verify Pickup OTP →
          </Link>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Published</span>
          <p className="text-3xl font-extrabold text-slate-900 mt-1">{total}</p>
          <span className="text-[11px] text-slate-500">All surplus listings</span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Active Available</span>
          <p className="text-3xl font-extrabold text-emerald-600 mt-1">{available}</p>
          <span className="text-[11px] text-slate-500">Ready for NGO claim</span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Claimed / Assigned</span>
          <p className="text-3xl font-extrabold text-indigo-600 mt-1">{claimed}</p>
          <span className="text-[11px] text-slate-500">In pickup pipeline</span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-teal-600 uppercase tracking-wider">Delivered Surplus</span>
          <p className="text-3xl font-extrabold text-teal-600 mt-1">{totalWeight} <span className="text-xs font-normal">KG</span></p>
          <span className="text-[11px] text-slate-500">{delivered} verified deliveries</span>
        </div>
      </div>

      {/* Recent Donations List */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="font-bold text-slate-900 text-sm">Recent Surplus Publications</h3>
          <Link to="/dashboard/provider/donations" className="text-xs font-bold text-emerald-600 hover:underline">
            View All Donations →
          </Link>
        </div>

        {donations.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Utensils className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm font-semibold text-slate-600">No surplus posted yet</p>
            <p className="text-xs text-slate-400 mt-1">Publish fresh cooked meals, bakery, or packaged food to connect with local NGOs.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {donations.slice(0, 5).map((d) => (
              <div key={d.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="font-bold text-sm text-slate-800">{d.foodName}</h4>
                  <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                    <span className="font-semibold text-emerald-600">{d.quantity} {d.unit}</span>
                    <span>·</span>
                    <span>Deadline: {new Date(d.pickupDeadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={d.status} />
                  {d.claimingNgoName && (
                    <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">
                      Claimed by: {d.claimingNgoName}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
