import React from 'react';
import { 
  Clock, MapPin, Building2, Utensils, 
  ShieldCheck, AlertCircle, ArrowRight 
} from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';

export const DonationCard = ({ donation, onClaim, onViewDetails, showClaimBtn = false }) => {
  const {
    id,
    foodName,
    category,
    foodType,
    quantity,
    unit,
    providerOrgName,
    pickupAddress,
    pickupDeadline,
    status,
    description,
  } = donation;

  // Calculate time remaining
  const getTimeRemaining = (deadlineIso) => {
    if (!deadlineIso) return null;
    const diffMs = new Date(deadlineIso) - new Date();
    if (diffMs <= 0) return { expired: true, text: 'Expired' };
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    if (diffHours === 0) return { urgent: true, text: `${diffMinutes}m left` };
    if (diffHours < 3) return { urgent: true, text: `${diffHours}h ${diffMinutes}m left` };
    return { urgent: false, text: `${diffHours}h left` };
  };

  const urgency = getTimeRemaining(pickupDeadline);

  // Food type styling
  const isVeg = foodType === 'VEGETARIAN' || foodType === 'VEGAN';

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group">
      <div className="p-5">
        {/* Top meta */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md border ${
              isVeg 
                ? 'bg-emerald-50 text-emerald-700 border-emerald-300' 
                : 'bg-rose-50 text-rose-700 border-rose-300'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${isVeg ? 'bg-emerald-600' : 'bg-rose-600'}`} />
              {foodType?.replace('_', ' ')}
            </span>
            <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
              {category?.replace('_', ' ')}
            </span>
          </div>
          <StatusBadge status={status} />
        </div>

        {/* Title & Quantity */}
        <h3 className="font-bold text-slate-800 text-base group-hover:text-emerald-700 transition line-clamp-1">
          {foodName}
        </h3>

        <div className="mt-2 flex items-baseline gap-1 text-slate-900">
          <span className="text-2xl font-extrabold text-emerald-600 tracking-tight">{quantity}</span>
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{unit}</span>
        </div>

        {description && (
          <p className="mt-2 text-xs text-slate-500 line-clamp-2 leading-relaxed">
            {description}
          </p>
        )}

        <div className="mt-4 pt-3 border-t border-slate-100 space-y-2 text-xs text-slate-600">
          <div className="flex items-center gap-2 truncate">
            <Building2 className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span className="font-medium text-slate-700 truncate">{providerOrgName}</span>
          </div>
          <div className="flex items-center gap-2 truncate">
            <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span className="truncate">{pickupAddress}</span>
          </div>
          <div className="flex items-center justify-between text-xs pt-1">
            <span className="flex items-center gap-1 text-slate-500">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              Pickup by:
            </span>
            {urgency && (
              <span className={`font-semibold px-2 py-0.5 rounded-md ${
                urgency.expired ? 'bg-slate-100 text-slate-500' :
                urgency.urgent ? 'bg-rose-50 text-rose-700 font-bold border border-rose-200' :
                'bg-slate-100 text-slate-700'
              }`}>
                {urgency.text}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
        <button
          onClick={() => onViewDetails(donation)}
          className="text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg hover:bg-slate-200/60 transition"
        >
          View Details
        </button>

        {showClaimBtn && status === 'AVAILABLE' && (
          <button
            onClick={() => onClaim(donation)}
            className="flex items-center gap-1 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 px-3.5 py-1.5 rounded-xl shadow-sm transition"
          >
            Claim Food <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
