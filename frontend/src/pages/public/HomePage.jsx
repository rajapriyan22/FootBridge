import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  HeartHandshake, ShieldCheck, ArrowRight, Utensils, 
  Building2, Truck, Users, Sparkles, CheckCircle2, 
  Clock, TrendingUp, AlertTriangle, Leaf, ChevronRight 
} from 'lucide-react';
import api from '../../services/api';
import { DonationCard } from '../../components/cards/DonationCard';

export const HomePage = () => {
  const [featuredDonations, setFeaturedDonations] = useState([]);
  const [impactStats, setImpactStats] = useState({
    totalKgDelivered: 195.0,
    totalMealsRescued: 488,
    deliverySuccessRate: 100.0,
    totalDonationsPosted: 6,
    totalProvidersConnected: 3,
    totalNgosConnected: 2,
    co2EmissionsSavedKg: 487.5,
    isLiveCalculated: true,
  });

  useEffect(() => {
    // Fetch live public donations
    const loadData = async () => {
      try {
        const res = await api.get('/donations/public');
        if (res.data?.data) {
          setFeaturedDonations(res.data.data.slice(0, 3));
        }
      } catch (err) {
        console.warn('Using default featured donations:', err.message);
      }

      try {
        const impactRes = await api.get('/impact/public');
        if (impactRes.data?.data) {
          setImpactStats(impactRes.data.data);
        }
      } catch (err) {
        console.warn('Using demo impact metrics:', err.message);
      }
    };
    loadData();
  }, []);

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-emerald-50/60 via-slate-50 to-white pt-16 pb-20 border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200">
                <Leaf className="w-3.5 h-3.5 text-emerald-600" />
                <span>Zero Hunger · Zero Food Waste Platform</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
                Bridge the Gap Between <span className="text-emerald-600">Surplus Food</span> & Those in Need
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                FoodBridge connects restaurants, hotels, hostels, and cafeterias with verified NGOs and shelters. Our platform ensures rapid discovery, transaction-safe claiming, and fraud-proof OTP handover.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Link
                  to="/register?role=PROVIDER"
                  className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/25 transition flex items-center justify-center gap-2"
                >
                  <Utensils className="w-4 h-4" />
                  Donate Surplus Food
                </Link>
                <Link
                  to="/register?role=NGO"
                  className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-bold text-sm text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 shadow-xs transition flex items-center justify-center gap-2"
                >
                  <Building2 className="w-4 h-4 text-emerald-600" />
                  Join as Verified NGO
                </Link>
                <Link
                  to="/how-it-works"
                  className="w-full sm:w-auto px-4 py-3.5 rounded-xl font-semibold text-sm text-slate-600 hover:text-emerald-600 transition flex items-center justify-center gap-1"
                >
                  Learn More <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Security Pill Highlights */}
              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs font-medium text-slate-500">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Verified Organizations Only
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Cryptographic OTP Handover
                </span>
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  Smart Matching Heuristic
                </span>
              </div>
            </div>

            {/* Right Card / Visual */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md bg-white rounded-3xl p-6 shadow-xl border border-slate-200/80 space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
                    <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Live Platform Status</span>
                  </div>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Active Dispatch
                  </span>
                </div>

                {/* Counter Cards */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                    <span className="text-xs text-slate-500 font-medium">Delivered Food</span>
                    <p className="text-2xl font-extrabold text-emerald-600 mt-0.5">{impactStats.totalKgDelivered} <span className="text-xs font-bold text-slate-400">KG</span></p>
                    <span className="text-[11px] text-slate-400">Total rescued weight</span>
                  </div>
                  <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                    <span className="text-xs text-slate-500 font-medium">Meals Served</span>
                    <p className="text-2xl font-extrabold text-teal-600 mt-0.5">{impactStats.totalMealsRescued}+</p>
                    <span className="text-[11px] text-slate-400">Nutritious meals provided</span>
                  </div>
                  <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                    <span className="text-xs text-slate-500 font-medium">Delivery Rate</span>
                    <p className="text-2xl font-extrabold text-indigo-600 mt-0.5">{impactStats.deliverySuccessRate}%</p>
                    <span className="text-[11px] text-slate-400">Verified fulfillment</span>
                  </div>
                  <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                    <span className="text-xs text-slate-500 font-medium">CO2 Abated</span>
                    <p className="text-2xl font-extrabold text-amber-600 mt-0.5">{impactStats.co2EmissionsSavedKg} <span className="text-xs font-bold text-slate-400">KG</span></p>
                    <span className="text-[11px] text-slate-400">Emissions saved</span>
                  </div>
                </div>

                {/* Workflow snapshot */}
                <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-100 text-xs space-y-2">
                  <div className="flex items-center justify-between font-bold text-emerald-900">
                    <span>Recent Handover Completed</span>
                    <span className="text-[11px] font-mono bg-white px-2 py-0.5 rounded border border-emerald-200">OTP Verified</span>
                  </div>
                  <p className="text-slate-600 text-xs leading-relaxed">
                    Grand Palace Hotel handed over 60 kg cooked meals to Hope Community Kitchen. Verified by platform actor.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Roles Overview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-600">Ecosystem Architecture</span>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Four Distinct Roles. One Integrated Mission.</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            FoodBridge enforces strict role-based access control and transparent ownership boundaries so every donation is accounted for from creation to final delivery.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* PROVIDER */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs hover:border-emerald-300 hover:shadow-md transition space-y-4">
            <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
              <Utensils className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">Role 1</span>
              <h3 className="text-lg font-bold text-slate-900">Food Providers</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Restaurants, hotels, cafeterias, and hostels publish surplus food with prep time, storage notes, and pickup deadlines. Verify collectors via OTP before handover.
            </p>
            <ul className="text-xs text-slate-500 space-y-1.5 pt-2 border-t border-slate-100">
              <li className="flex items-center gap-1.5">✓ Post surplus food listings</li>
              <li className="flex items-center gap-1.5">✓ Check collector profile & photo</li>
              <li className="flex items-center gap-1.5">✓ Validate 6-digit pickup OTP</li>
            </ul>
          </div>

          {/* NGO */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs hover:border-emerald-300 hover:shadow-md transition space-y-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Role 2</span>
              <h3 className="text-lg font-bold text-slate-900">Verified NGOs</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Registered charitable organizations and community kitchens discover donations, execute claims, assign collectors, and confirm final delivery receipt.
            </p>
            <ul className="text-xs text-slate-500 space-y-1.5 pt-2 border-t border-slate-100">
              <li className="flex items-center gap-1.5">✓ Document verification process</li>
              <li className="flex items-center gap-1.5">✓ Transaction-safe claiming</li>
              <li className="flex items-center gap-1.5">✓ Assign authorized collectors</li>
            </ul>
          </div>

          {/* COLLECTOR */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs hover:border-emerald-300 hover:shadow-md transition space-y-4">
            <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">Role 3</span>
              <h3 className="text-lg font-bold text-slate-900">Authorized Collectors</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              NGO staff and NGO-approved volunteers accept pickup assignments, navigate to donor locations, present OTPs, and deliver nutritious food safely.
            </p>
            <ul className="text-xs text-slate-500 space-y-1.5 pt-2 border-t border-slate-100">
              <li className="flex items-center gap-1.5">✓ NGO affiliation approval</li>
              <li className="flex items-center gap-1.5">✓ Real-time task dashboard</li>
              <li className="flex items-center gap-1.5">✓ Present OTP for collection</li>
            </ul>
          </div>

          {/* ADMIN */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs hover:border-emerald-300 hover:shadow-md transition space-y-4">
            <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-bold text-purple-700 uppercase tracking-wider">Role 4</span>
              <h3 className="text-lg font-bold text-slate-900">Platform Admin</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Reviews NGO legal and tax documentation, approves collectors, monitors platform health, inspects immutable audit logs, and handles inquiries.
            </p>
            <ul className="text-xs text-slate-500 space-y-1.5 pt-2 border-t border-slate-100">
              <li className="flex items-center gap-1.5">✓ NGO & collector verification</li>
              <li className="flex items-center gap-1.5">✓ Complete audit log tracking</li>
              <li className="flex items-center gap-1.5">✓ System-wide impact metrics</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Featured Donations Feed */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-600">Fresh Surplus Listings</span>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">Available Food Ready for Rescue</h2>
            <p className="text-xs text-slate-500 mt-1">Real-time donations awaiting claim by verified NGOs.</p>
          </div>
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:text-emerald-700 hover:underline"
          >
            Sign in to Browse & Claim Full List <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {featuredDonations.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
            <Utensils className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h4 className="font-bold text-slate-800">No active public surplus right now</h4>
            <p className="text-xs text-slate-500 mt-1">New listings from partner hotels and restaurants are published continuously.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredDonations.map((d) => (
              <DonationCard
                key={d.id}
                donation={d}
                onViewDetails={() => window.location.href = '/login'}
                showClaimBtn={false}
              />
            ))}
          </div>
        )}
      </section>

      {/* Smart NGO Matching Visual Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 rounded-3xl p-8 lg:p-12 text-white shadow-xl relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="text-xs font-extrabold tracking-wider text-emerald-400 uppercase">
                Section 15 Specification Feature
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Smart NGO Matching Algorithm
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Rather than broadcasting blindly, FoodBridge computes an objective compatibility heuristic score for verified NGOs based on geographic distance, beneficiary capacity, and pickup deadline urgency.
              </p>

              {/* Formula Callout */}
              <div className="p-4 bg-slate-800/90 rounded-2xl border border-emerald-500/30 font-mono text-xs text-emerald-300 space-y-1">
                <span className="text-slate-400 block font-sans text-[11px] uppercase font-bold">Standard Formula</span>
                <p className="text-sm font-bold text-white">Score = 0.4 × DistanceScore + 0.3 × CapacityScore + 0.3 × UrgencyScore</p>
                <p className="text-[11px] text-slate-400 font-sans">
                  *Transparent deterministic calculation ensuring the fastest rescue while avoiding food expiry.
                </p>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/10 space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300">Live Match Sample</h4>
              
              <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-white">Hope Community Kitchen</span>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    94.0% Match
                  </span>
                </div>
                <div className="text-xs text-slate-400 space-y-1">
                  <p className="flex justify-between"><span>Distance: 3.8 km away</span> <span className="text-emerald-400">Score: 85/100</span></p>
                  <p className="flex justify-between"><span>Capacity: 250 beneficiaries</span> <span className="text-emerald-400">Score: 100/100</span></p>
                  <p className="flex justify-between"><span>Urgency Window: 4 hours left</span> <span className="text-emerald-400">Score: 100/100</span></p>
                </div>
              </div>

              <p className="text-[11px] text-slate-400 italic">
                Only verified recipient organizations that can safely collect before deadline are surfaced.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-emerald-600 rounded-3xl p-8 sm:p-12 text-center text-white space-y-6 shadow-xl shadow-emerald-700/20">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready to Make a Measurable Social Impact?
          </h2>
          <p className="text-sm sm:text-base text-emerald-100 max-w-2xl mx-auto leading-relaxed">
            Join hundreds of food providers and charitable organizations already redirecting wholesome surplus food to communities in need.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link
              to="/register"
              className="w-full sm:w-auto px-8 py-3.5 bg-white text-emerald-700 hover:bg-emerald-50 font-extrabold text-sm rounded-xl shadow-md transition"
            >
              Create Free Account
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-8 py-3.5 bg-emerald-700/70 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl border border-emerald-500/60 transition"
            >
              Sign In to Dashboard
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
