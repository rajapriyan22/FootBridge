import React from 'react';
import { 
  HeartHandshake, ShieldCheck, Scale, Cpu, 
  Leaf, Target, Award, CheckCircle2, AlertTriangle, ArrowRight 
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const AboutPage = () => {
  return (
    <div className="space-y-16 py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
          About FoodBridge
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
          Smart Food Surplus Rescue & Redistribution
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          A centralized digital platform architected to eliminate edible food waste by connecting institutional food providers with verified charitable organizations and authorized collectors.
        </p>
      </div>

      {/* Problem Statement Card */}
      <div className="bg-rose-50/70 border border-rose-200/80 rounded-3xl p-8 lg:p-10 space-y-6">
        <div className="flex items-center gap-3 text-rose-700">
          <div className="p-2.5 bg-rose-100 rounded-xl">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold">The Problem We Are Solving</h2>
        </div>

        <p className="text-sm text-slate-700 leading-relaxed">
          Large quantities of edible food are wasted daily by restaurants, hotels, hostels, caterers, and events, while charitable organizations, shelters, and community kitchens struggle to procure enough food to feed vulnerable populations. Existing coordination relies on fragmented phone calls and informal messaging groups, creating severe friction:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-700">
          <div className="p-4 bg-white/90 rounded-2xl border border-rose-100 space-y-1">
            <span className="font-bold text-rose-800">Time-Critical Expiry:</span>
            <p>Perishable surplus often expires before an organization can be found or notified.</p>
          </div>
          <div className="bg-white/90 p-4 rounded-2xl border border-rose-100 space-y-1">
            <span className="font-bold text-rose-800">Duplicate Claims & Chaos:</span>
            <p>Multiple NGOs may attempt to pick up the same food, leading to wasted volunteer trips.</p>
          </div>
          <div className="bg-white/90 p-4 rounded-2xl border border-rose-100 space-y-1">
            <span className="font-bold text-rose-800">Unauthorized Pickups & Theft:</span>
            <p>Without verification, unauthorized individuals may collect food under false pretenses.</p>
          </div>
          <div className="bg-white/90 p-4 rounded-2xl border border-rose-100 space-y-1">
            <span className="font-bold text-rose-800">Zero Accountability & Impact Tracking:</span>
            <p>Donors have no visibility into whether their donated food was safely delivered or consumed.</p>
          </div>
        </div>
      </div>

      {/* The Solution */}
      <div className="bg-white border border-slate-200/90 rounded-3xl p-8 lg:p-10 shadow-sm space-y-8">
        <div className="flex items-center gap-3 text-emerald-700">
          <div className="p-2.5 bg-emerald-100 rounded-xl">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">The FoodBridge Solution</h2>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed">
          FoodBridge replaces informal coordination with a transactional, secure, role-based platform designed with serious software engineering principles:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              1
            </div>
            <h3 className="font-bold text-slate-800 text-sm">Vetted NGO Ecosystem</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Only verified NGOs and community kitchens can view and claim available food, verified via legal registration certificates.
            </p>
          </div>

          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
              2
            </div>
            <h3 className="font-bold text-slate-800 text-sm">Cryptographic OTP Handover</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Every pickup generates a secure, one-time numeric token validated strictly on the backend before status becomes COLLECTED.
            </p>
          </div>

          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-bold">
              3
            </div>
            <h3 className="font-bold text-slate-800 text-sm">Real Impact Calculations</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Every statistic is computed from verified completed deliveries—never inflated from unconfirmed claims or estimates.
            </p>
          </div>
        </div>
      </div>

      {/* Tech Stack Callout */}
      <div className="bg-slate-900 rounded-3xl p-8 lg:p-10 text-white shadow-xl space-y-6">
        <div className="flex items-center gap-3 text-emerald-400">
          <Cpu className="w-6 h-6" />
          <h2 className="text-2xl font-bold text-white">Full-Stack Architecture & Engineering</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs text-slate-300">
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider">Backend Architecture</h3>
            <ul className="space-y-2">
              <li className="flex items-center gap-2">✓ <strong>Java 21 & Spring Boot 3:</strong> Layered Controller-Service-Repository pattern.</li>
              <li className="flex items-center gap-2">✓ <strong>Spring Security & JWT:</strong> Stateless authentication with role-based access control.</li>
              <li className="flex items-center gap-2">✓ <strong>Spring Data JPA & Hibernate:</strong> Relational entity mappings and optimistic locking.</li>
              <li className="flex items-center gap-2">✓ <strong>Database:</strong> Native MySQL integration with transaction isolation.</li>
            </ul>
          </div>
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider">Frontend Architecture</h3>
            <ul className="space-y-2">
              <li className="flex items-center gap-2">✓ <strong>React & Vite:</strong> Ultra-fast modern single-page application.</li>
              <li className="flex items-center gap-2">✓ <strong>Tailwind CSS:</strong> Polished responsive UI with custom status design system.</li>
              <li className="flex items-center gap-2">✓ <strong>React Router & Axios:</strong> Protected routes and automated token interceptors.</li>
              <li className="flex items-center gap-2">✓ <strong>Lucide Icons:</strong> Semantic accessible iconography throughout.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="text-center pt-4">
        <Link
          to="/register"
          className="inline-flex items-center gap-2 px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md transition"
        >
          Join the FoodBridge Movement <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
