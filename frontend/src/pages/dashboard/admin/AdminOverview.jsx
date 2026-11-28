import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, Users, Building2, Utensils, 
  Truck, FileText, CheckCircle2, AlertTriangle, 
  TrendingUp, ArrowRight 
} from 'lucide-react';
import api from '../../../services/api';

export const AdminOverview = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/admin/stats');
        if (res.data?.data) {
          setStats(res.data.data);
        }
      } catch (err) {
        console.warn('Error loading admin stats:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (!stats) return null;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-purple-100 text-purple-700 rounded-2xl">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Platform Administration</h1>
            <p className="text-xs text-slate-500 mt-0.5">Section 14: Central monitoring, legal NGO vetting, and system audit logs.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {stats.pendingNgoVerifications > 0 && (
            <Link
              to="/dashboard/admin/ngos"
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-xs transition"
            >
              {stats.pendingNgoVerifications} Pending NGO Reviews →
            </Link>
          )}
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Users</span>
          <p className="text-3xl font-extrabold text-slate-900 mt-1">{stats.totalUsers}</p>
          <span className="text-[11px] text-slate-500">{stats.totalProviders} providers · {stats.totalNgos} NGOs</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-amber-600 uppercase tracking-wider">Pending NGO Reviews</span>
          <p className="text-3xl font-extrabold text-amber-600 mt-1">{stats.pendingNgoVerifications}</p>
          <span className="text-[11px] text-slate-500">{stats.verifiedNgos} verified NGOs</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Completed Deliveries</span>
          <p className="text-3xl font-extrabold text-emerald-600 mt-1">{stats.completedDonations}</p>
          <span className="text-[11px] text-slate-500">{stats.totalDonations} total posted</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Delivery Rate</span>
          <p className="text-3xl font-extrabold text-indigo-600 mt-1">{stats.deliverySuccessRate}%</p>
          <span className="text-[11px] text-slate-500">{stats.totalQuantityDelivered} kg food delivered</span>
        </div>
      </div>

      {/* Administrative Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          to="/dashboard/admin/ngos"
          className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs hover:border-emerald-300 hover:shadow-md transition space-y-3 group"
        >
          <div className="flex items-center justify-between">
            <div className="p-3 bg-emerald-100 text-emerald-700 rounded-2xl">
              <Building2 className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">NGO Verification Queue</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Review legal 80G tax exemptions, charity certificates, and set status to VERIFIED or request correction.
          </p>
        </Link>

        <Link
          to="/dashboard/admin/users"
          className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs hover:border-emerald-300 hover:shadow-md transition space-y-3 group"
        >
          <div className="flex items-center justify-between">
            <div className="p-3 bg-purple-100 text-purple-700 rounded-2xl">
              <Users className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-purple-600 group-hover:translate-x-1 transition" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">User Directory & Status</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Manage provider and NGO accounts, inspect roles, and activate or suspend platform access.
          </p>
        </Link>

        <Link
          to="/dashboard/admin/audit-logs"
          className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs hover:border-emerald-300 hover:shadow-md transition space-y-3 group"
        >
          <div className="flex items-center justify-between">
            <div className="p-3 bg-indigo-100 text-indigo-700 rounded-2xl">
              <FileText className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">Immutable Audit Trail</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Review chronological system logs recording logins, claims, OTP handovers, and admin decisions.
          </p>
        </Link>
      </div>
    </div>
  );
};
