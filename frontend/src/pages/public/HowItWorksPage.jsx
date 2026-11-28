import React, { useState } from 'react';
import { 
  Utensils, Building2, Truck, ShieldCheck, 
  KeyRound, CheckCircle2, ArrowRight, ArrowDown, 
  Clock, Package, FileText, Check 
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const HowItWorksPage = () => {
  const [activeTab, setActiveTab] = useState('provider');

  return (
    <div className="space-y-16 py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Title */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
          Platform Architecture
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
          How FoodBridge Works
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          From donor surplus publication to verified delivery confirmation, explore our transparent, secure 5-stage redistribution lifecycle.
        </p>
      </div>

      {/* Role Selection Tabs */}
      <div className="flex justify-center">
        <div className="inline-flex p-1.5 bg-slate-200/70 rounded-2xl gap-1">
          <button
            onClick={() => setActiveTab('provider')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition ${
              activeTab === 'provider'
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Utensils className="w-4 h-4" />
            Food Provider Flow
          </button>
          <button
            onClick={() => setActiveTab('ngo')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition ${
              activeTab === 'ngo'
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-4 h-4" />
            Verified NGO Flow
          </button>
          <button
            onClick={() => setActiveTab('collector')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition ${
              activeTab === 'collector'
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Truck className="w-4 h-4" />
            Collector Flow
          </button>
        </div>
      </div>

      {/* Active Workflow Display */}
      <div className="bg-white border border-slate-200/90 rounded-3xl p-8 lg:p-12 shadow-sm">
        {activeTab === 'provider' && (
          <div className="space-y-10">
            <div className="border-b border-slate-100 pb-6 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-slate-900">Food Provider Redistribution Journey</h3>
                <p className="text-sm text-slate-500 mt-1">For hotels, restaurants, bakeries, hostels, and banquet caterers.</p>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                Provider Experience
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-sm">1</div>
                <h4 className="font-bold text-slate-800 text-sm">Post Surplus Food</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Enter food name, category, quantity, unit, preparation time, and pickup deadline. System marks donation AVAILABLE.
                </p>
              </div>

              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm">2</div>
                <h4 className="font-bold text-slate-800 text-sm">NGO Claims Food</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  A verified NGO claims the food transactionally. Status changes to CLAIMED. Provider receives immediate in-app notification.
                </p>
              </div>

              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm">3</div>
                <h4 className="font-bold text-slate-800 text-sm">Verify Collector & OTP</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Collector arrives. Provider verifies collector identity, enters the 6-digit OTP code, and backend unlocks handover.
                </p>
              </div>

              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-sm">4</div>
                <h4 className="font-bold text-slate-800 text-sm">Delivery Confirmed</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Recipient NGO confirms safe receipt. Donation marked DELIVERED and added to provider's verified social impact report.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'ngo' && (
          <div className="space-y-10">
            <div className="border-b border-slate-100 pb-6 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-slate-900">Verified NGO & Shelter Workflow</h3>
                <p className="text-sm text-slate-500 mt-1">For registered charitable trusts, community kitchens, and relief shelters.</p>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                NGO Experience
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-sm">1</div>
                <h4 className="font-bold text-slate-800 text-sm">Platform Verification</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Submit 80G/12A registration certificates and beneficiary capacity. Platform admin vets and approves the organization.
                </p>
              </div>

              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm">2</div>
                <h4 className="font-bold text-slate-800 text-sm">Smart Discovery & Claim</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Browse available surplus with distance, veg/non-veg, and category filters. Click Claim with atomic concurrency protection.
                </p>
              </div>

              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm">3</div>
                <h4 className="font-bold text-slate-800 text-sm">Assign Collector</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Select an approved staff member or volunteer driver. The platform instantly issues a secure pickup assignment and OTP code.
                </p>
              </div>

              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-sm">4</div>
                <h4 className="font-bold text-slate-800 text-sm">Confirm Food Receipt</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  When food arrives at kitchen, confirm delivered quantity and meal condition. Feeds platform impact metrics immediately.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'collector' && (
          <div className="space-y-10">
            <div className="border-b border-slate-100 pb-6 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-slate-900">Authorized Collector & Driver Journey</h3>
                <p className="text-sm text-slate-500 mt-1">For NGO staff and authorized volunteer drivers.</p>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                Collector Experience
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm">1</div>
                <h4 className="font-bold text-slate-800 text-sm">Affiliation Approval</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Register with photo ID, request affiliation with an NGO, and get approved by the NGO logistics lead.
                </p>
              </div>

              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm">2</div>
                <h4 className="font-bold text-slate-800 text-sm">Receive & Accept Task</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Receive pickup assignment on mobile dashboard with donor address, phone, and pickup deadline. Accept task.
                </p>
              </div>

              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-sm">3</div>
                <h4 className="font-bold text-slate-800 text-sm">Arrive & Present OTP</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Reach donor kitchen, show one-time numeric OTP to provider. Handover is authorized and status updates to COLLECTED.
                </p>
              </div>

              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-sm">4</div>
                <h4 className="font-bold text-slate-800 text-sm">Deliver to Recipient</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Drive to shelter/community kitchen destination, deliver insulated food containers, and mark task completed.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Security & OTP Deep Dive */}
      <div className="bg-slate-900 rounded-3xl p-8 lg:p-12 text-white shadow-xl space-y-6">
        <div className="flex items-center gap-3 text-emerald-400">
          <KeyRound className="w-6 h-6" />
          <h2 className="text-2xl font-bold text-white">Section 11: OTP Security Handover Protocol</h2>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed max-w-3xl">
          To completely eliminate food interception, unauthorized collections, and fake handovers, FoodBridge enforces an end-to-end cryptographic pickup verification workflow:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-300">
          <div className="p-5 bg-slate-800/80 rounded-2xl border border-slate-700 space-y-2">
            <span className="font-bold text-emerald-400 block text-sm">1. SHA-256 Hashed Storage</span>
            <p>The 6-digit numeric OTP is generated securely and hashed on the server with SHA-256 before persistence. It is never exposed in public endpoints.</p>
          </div>
          <div className="p-5 bg-slate-800/80 rounded-2xl border border-slate-700 space-y-2">
            <span className="font-bold text-emerald-400 block text-sm">2. 5-Attempt Lockout Limit</span>
            <p>To prevent brute-force attacks, the pickup assignment tracks failed attempts. If 5 invalid attempts occur, the task is locked and marked PICKUP_FAILED.</p>
          </div>
          <div className="p-5 bg-slate-800/80 rounded-2xl border border-slate-700 space-y-2">
            <span className="font-bold text-emerald-400 block text-sm">3. Verified Actor Audit Log</span>
            <p>Every successful verification records the actor email, timestamp, and transitions the donation to COLLECTED in an immutable platform audit log.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
