import React from 'react';
import { 
  Building2, MapPin, Phone, Clock, 
  KeyRound, ShieldCheck, Truck, ArrowRight, CheckCircle2 
} from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';

export const PickupTaskCard = ({ 
  task, 
  onAccept, 
  onMarkInTransit, 
  onConfirmDelivery 
}) => {
  const {
    id,
    foodName,
    quantity,
    unit,
    pickupDeadline,
    providerOrgName,
    providerPhone,
    pickupAddress,
    ngoOrgName,
    ngoAddress,
    ngoContactPhone,
    otpCode,
    status,
  } = task;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-2 mb-2">
          <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-200">
            Pickup Task #{id}
          </span>
          <StatusBadge status={status} />
        </div>

        <h3 className="font-bold text-slate-800 text-base">{foodName}</h3>
        <p className="text-sm font-extrabold text-emerald-600 mt-0.5">
          {quantity} {unit}
        </p>

        {/* Route Details: Donor to Recipient */}
        <div className="mt-4 p-3 bg-slate-50 rounded-xl space-y-3 text-xs border border-slate-100">
          <div>
            <div className="flex items-center gap-1.5 font-bold text-slate-700 mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Pickup From: {providerOrgName}
            </div>
            <p className="text-slate-500 pl-3.5 flex items-center gap-1 truncate">
              <MapPin className="w-3 h-3 flex-shrink-0" /> {pickupAddress}
            </p>
            {providerPhone && (
              <p className="text-slate-500 pl-3.5 flex items-center gap-1 mt-0.5">
                <Phone className="w-3 h-3 flex-shrink-0" /> {providerPhone}
              </p>
            )}
          </div>

          <div className="border-t border-slate-200/60 pt-2">
            <div className="flex items-center gap-1.5 font-bold text-slate-700 mb-1">
              <span className="w-2 h-2 rounded-full bg-indigo-500" />
              Deliver To: {ngoOrgName}
            </div>
            <p className="text-slate-500 pl-3.5 flex items-center gap-1 truncate">
              <MapPin className="w-3 h-3 flex-shrink-0" /> {ngoAddress}
            </p>
            {ngoContactPhone && (
              <p className="text-slate-500 pl-3.5 flex items-center gap-1 mt-0.5">
                <Phone className="w-3 h-3 flex-shrink-0" /> {ngoContactPhone}
              </p>
            )}
          </div>
        </div>

        {/* Secure OTP Card */}
        {otpCode && status !== 'DELIVERED' && (
          <div className="mt-4 p-3.5 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1">
                  <KeyRound className="w-3.5 h-3.5 text-emerald-600" /> Secure Handover OTP
                </span>
                <p className="text-[11px] text-emerald-700/80 mt-0.5">
                  Show this OTP to provider upon pickup
                </p>
              </div>
              <div className="bg-white px-3.5 py-1.5 rounded-lg border-2 border-emerald-500 shadow-sm">
                <span className="text-lg font-mono font-extrabold text-emerald-700 tracking-widest">
                  {otpCode}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
        {status === 'ASSIGNED' && (
          <button
            onClick={() => onAccept(task.id)}
            className="w-full text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 py-2 rounded-xl transition shadow-sm"
          >
            Accept Assignment
          </button>
        )}

        {status === 'ACCEPTED' && (
          <button
            onClick={() => onMarkInTransit(task.id)}
            className="w-full text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 py-2 rounded-xl transition shadow-sm flex items-center justify-center gap-1.5"
          >
            <Truck className="w-3.5 h-3.5" /> Start Trip (In Transit)
          </button>
        )}

        {(status === 'COLLECTED' || status === 'IN_TRANSIT') && (
          <button
            onClick={() => onConfirmDelivery(task)}
            className="w-full text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 py-2 rounded-xl transition shadow-sm flex items-center justify-center gap-1.5"
          >
            <CheckCircle2 className="w-3.5 h-3.5" /> Confirm Delivery to NGO
          </button>
        )}

        {status === 'DELIVERED' && (
          <div className="w-full text-center py-1 text-xs font-bold text-teal-700 bg-teal-50 rounded-lg border border-teal-200">
            ✓ Successfully Delivered & Completed
          </div>
        )}
      </div>
    </div>
  );
};
