import React from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, ShieldCheck, Mail, Phone, MapPin, Github, Heart } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand Col */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center text-white">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <span className="text-xl font-extrabold tracking-tight text-white">
                Food<span className="text-emerald-400">Bridge</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Smart Food Surplus Rescue & Redistribution Platform connecting food providers with verified NGOs, shelters, and authorized collectors to eliminate hunger and avoid food waste.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold bg-emerald-950/60 border border-emerald-800/80 px-3 py-1.5 rounded-lg w-fit">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Verified NGO & OTP Handover</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Platform</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li><Link to="/" className="hover:text-emerald-400 transition">Home</Link></li>
              <li><Link to="/how-it-works" className="hover:text-emerald-400 transition">How It Works</Link></li>
              <li><Link to="/impact" className="hover:text-emerald-400 transition">Impact Analytics</Link></li>
              <li><Link to="/about" className="hover:text-emerald-400 transition">About Our Mission</Link></li>
              <li><Link to="/contact" className="hover:text-emerald-400 transition">Contact & Support</Link></li>
            </ul>
          </div>

          {/* Stakeholders */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Roles & Portals</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li><Link to="/register?role=PROVIDER" className="hover:text-emerald-400 transition">Food Providers (Hotels & Restaurants)</Link></li>
              <li><Link to="/register?role=NGO" className="hover:text-emerald-400 transition">Verified NGOs & Shelters</Link></li>
              <li><Link to="/register?role=COLLECTOR" className="hover:text-emerald-400 transition">Authorized Food Collectors</Link></li>
              <li><Link to="/login" className="hover:text-emerald-400 transition">Platform Login</Link></li>
              <li><Link to="/how-it-works" className="hover:text-emerald-400 transition">OTP Verification Safety</Link></li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Support & Standards</h4>
            <ul className="space-y-3 text-xs text-slate-400">
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>support@foodbridge.org</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>+91 (011) 2345-6789</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>National Food Security Center, New Delhi, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} FoodBridge Platform. All rights reserved. Built for social impact & food security.</p>
          <p className="flex items-center gap-1 text-slate-400">
            Rescuing surplus edible food with care <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
          </p>
        </div>
      </div>
    </footer>
  );
};
