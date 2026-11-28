import React from 'react';
import { Sparkles, MapPin, Users, Clock, Info } from 'lucide-react';

export const SmartMatchBadge = ({ recommendation }) => {
  if (!recommendation) return null;

  const { matchScore, distanceKm, beneficiaryCapacity, reasons } = recommendation;

  // Determine score color
  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-700 bg-emerald-50 border-emerald-300';
    if (score >= 60) return 'text-amber-700 bg-amber-50 border-amber-300';
    return 'text-slate-700 bg-slate-50 border-slate-300';
  };

  return (
    <div className="bg-gradient-to-br from-emerald-50/70 via-teal-50/40 to-slate-50 rounded-xl p-3 border border-emerald-200/80 shadow-sm">
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
          <Sparkles className="w-4 h-4 text-emerald-600 animate-pulse" />
          <span>Smart NGO Match</span>
        </div>
        <span className={`text-xs font-extrabold px-2 py-0.5 rounded-full border ${getScoreColor(matchScore)}`}>
          {matchScore}% Match
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 mb-2">
        <div className="flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-emerald-600" />
          <span>{distanceKm ? `${distanceKm} km away` : 'Nearby'}</span>
        </div>
        <div className="flex items-center gap-1">
          <Users className="w-3.5 h-3.5 text-teal-600" />
          <span>Cap: {beneficiaryCapacity || '50+'}</span>
        </div>
      </div>

      {reasons && reasons.length > 0 && (
        <div className="text-[11px] text-slate-600 bg-white/70 p-1.5 rounded-lg border border-emerald-100 space-y-0.5">
          {reasons.slice(0, 2).map((r, i) => (
            <p key={i} className="flex items-center gap-1 truncate">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
              {r}
            </p>
          ))}
        </div>
      )}
    </div>
  );
};
