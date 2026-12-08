import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Truck, CheckCircle2, Clock, KeyRound, 
  Building2, UserCheck, AlertCircle, ArrowRight 
} from 'lucide-react';
import api from '../../../services/api';
import { StatusBadge } from '../../../components/common/StatusBadge';

export const CollectorOverview = () => {
  const [profile, setProfile] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profRes, taskRes] = await Promise.allSettled([
          api.get('/collectors/me'),
          api.get('/pickups/my-tasks'),
        ]);

        if (profRes.status === 'fulfilled' && profRes.value.data?.data) {
          setProfile(profRes.value.data.data);
        }
        if (taskRes.status === 'fulfilled' && taskRes.value.data?.data) {
          setTasks(taskRes.value.data.data);
        }
      } catch (err) {
        console.warn('Error loading collector dashboard:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const pendingTasks = tasks.filter((t) => t.status === 'ASSIGNED' || t.status === 'ACCEPTED' || t.status === 'IN_TRANSIT');
  const deliveredTasks = tasks.filter((t) => t.status === 'DELIVERED');

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Profile Card */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-100 text-indigo-700 font-extrabold flex items-center justify-center text-xl shadow-xs">
            {profile?.fullName?.charAt(0) || 'C'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">{profile?.fullName}</h1>
              {profile?.status && <StatusBadge status={profile.status} />}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {profile?.designation || 'Volunteer'} · Affiliated with: <strong className="text-slate-800">{profile?.organizationName || 'Pending Selection'}</strong>
            </p>
          </div>
        </div>

        <Link
          to="/dashboard/collector/tasks"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-sm transition"
        >
          <Truck className="w-4 h-4" />
          View Pickup Tasks ({pendingTasks.length})
        </Link>
      </div>

      {/* Pending Approval Prompt */}
      {profile?.status === 'PENDING' && (
        <div className="p-5 bg-amber-50 border border-amber-200 rounded-3xl flex items-start gap-3 shadow-xs">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900 space-y-1">
            <h3 className="font-bold text-sm text-amber-950">
              Pending Approval from {profile?.organizationName || 'Your NGO'}
            </h3>
            <p className="text-amber-800">
              Your collector registration is waiting for NGO approval before pickups can be assigned to you.
              Log in as <strong>{profile?.organizationName || 'your affiliated NGO'}</strong>, open <strong>Collectors</strong>, and click <strong>Approve for Pickups</strong>.
            </p>
          </div>
        </div>
      )}

      {/* Active Pickup Prompt */}
      {pendingTasks.length > 0 && (
        <div className="p-5 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-2xl">
              <KeyRound className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="font-bold text-emerald-950 text-sm">
                Active Pickup Task Ready: {pendingTasks[0].foodName}
              </h3>
              <p className="text-xs text-emerald-800/80 mt-0.5">
                Collect from {pendingTasks[0].providerOrgName}. Your 6-digit OTP code is ready to present.
              </p>
            </div>
          </div>
          <Link
            to="/dashboard/collector/tasks"
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition shadow-xs flex-shrink-0"
          >
            Open Task & OTP →
          </Link>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Pickups</span>
          <p className="text-3xl font-extrabold text-slate-900 mt-1">{tasks.length}</p>
          <span className="text-[11px] text-slate-500">Lifetime assignments</span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Active Pickups</span>
          <p className="text-3xl font-extrabold text-indigo-600 mt-1">{pendingTasks.length}</p>
          <span className="text-[11px] text-slate-500">Requires collection</span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-teal-600 uppercase tracking-wider">Completed Deliveries</span>
          <p className="text-3xl font-extrabold text-teal-600 mt-1">{deliveredTasks.length}</p>
          <span className="text-[11px] text-slate-500">Safely dropped at NGO</span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Affiliation Status</span>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1 capitalize">{profile?.status?.toLowerCase() || 'Pending'}</p>
          <span className="text-[11px] text-slate-500">{profile?.organizationName}</span>
        </div>
      </div>
    </div>
  );
};
