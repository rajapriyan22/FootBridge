import React from 'react';
import { 
  Building2, MapPin, Clock, User, 
  Truck, ArrowRight, ShieldCheck, XCircle 
} from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';

export const ClaimCard = ({ claim, onAssignCollector, onConfirmReceipt, onCancelClaim }) => {
  const {
    id,
    donationId,
    foodName,
    quantity,
    unit,
    providerOrgName,
    pickupAddress,
    pickupDeadline,
    status,
    donationStatus,
    claimedAt,
    assignedCollectorName,
    pickupStatus,
  } = claim;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-2 mb-2">
          <span className="text-xs font-bold text-slate-400">Claim #{id}</span>
          <StatusBadge status={donationStatus || status} />
        </div>

        <h3 className="font-bold text-slate-800 text-base line-clamp-1">{foodName}</h3>
        
        <div className="mt-1 flex items-baseline gap-1 text-slate-900">
          <span className="text-xl font-extrabold text-emerald-600">{quantity}</span>
          <span className="text-xs font-semibold text-slate-500 uppercase">{unit}</span>
        </div>

        <div className="mt-3 space-y-1.5 text-xs text-slate-600 border-t border-slate-100 pt-3">
          <div className="flex items-center gap-2">
            <Building2 className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span className="font-medium text-slate-700">{providerOrgName}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span className="truncate">{pickupAddress}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span>Deadline: {new Date(pickupDeadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        </div>

        {/* Collector status box */}
        <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-100">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">Collector:</span>
            {assignedCollectorName ? (
              <span className="font-bold text-indigo-700 flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-indigo-500" />
                {assignedCollectorName}
              </span>
            ) : (
              <span className="text-amber-600 font-semibold bg-amber-50 px-2 py-0.5 rounded">
                Unassigned
              </span>
            )}
          </div>
          {pickupStatus && (
            <div className="mt-1.5 text-[11px] text-slate-500 flex items-center justify-between">
              <span>Pickup Status:</span>
              <span className="font-semibold text-slate-700 capitalize">{pickupStatus.toLowerCase().replace('_', ' ')}</span>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        {status === 'ACTIVE' && donationStatus !== 'COLLECTED' && donationStatus !== 'DELIVERED' && (
          <button
            onClick={() => onCancelClaim(claim)}
            className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg transition"
          >
            Cancel
          </button>
        )}

        <div className="flex items-center gap-2 ml-auto">
          {!assignedCollectorName && status === 'ACTIVE' && (
            <button
              onClick={() => onAssignCollector(claim)}
              className="text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 px-3 py-1.5 rounded-xl transition shadow-sm flex items-center gap-1"
            >
              Assign Collector <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          {(pickupStatus === 'COLLECTED' || donationStatus === 'COLLECTED') && (
            <button
              onClick={() => onConfirmReceipt(claim)}
              className="text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 rounded-xl transition shadow-sm flex items-center gap-1"
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Confirm Receipt
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
