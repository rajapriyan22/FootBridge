import React from 'react';
import { 
  CheckCircle2, Clock, AlertTriangle, XCircle, 
  Truck, ShieldCheck, ShieldAlert, PackageCheck 
} from 'lucide-react';

export const StatusBadge = ({ status, className = '' }) => {
  if (!status) return null;

  const normalized = status.toUpperCase();

  const configs = {
    AVAILABLE: {
      label: 'Available',
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: Clock,
    },
    CLAIMED: {
      label: 'Claimed',
      bg: 'bg-blue-50 text-blue-700 border-blue-200',
      icon: CheckCircle2,
    },
    PICKUP_ASSIGNED: {
      label: 'Pickup Assigned',
      bg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      icon: Truck,
    },
    ACCEPTED: {
      label: 'Accepted',
      bg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      icon: CheckCircle2,
    },
    IN_TRANSIT: {
      label: 'In Transit',
      bg: 'bg-amber-50 text-amber-700 border-amber-200',
      icon: Truck,
    },
    COLLECTED: {
      label: 'Collected',
      bg: 'bg-amber-50 text-amber-700 border-amber-200',
      icon: PackageCheck,
    },
    DELIVERED: {
      label: 'Delivered',
      bg: 'bg-teal-50 text-teal-700 border-teal-200',
      icon: CheckCircle2,
    },
    CANCELLED: {
      label: 'Cancelled',
      bg: 'bg-rose-50 text-rose-700 border-rose-200',
      icon: XCircle,
    },
    EXPIRED: {
      label: 'Expired',
      bg: 'bg-slate-100 text-slate-600 border-slate-200',
      icon: Clock,
    },
    PICKUP_FAILED: {
      label: 'Pickup Failed',
      bg: 'bg-rose-50 text-rose-700 border-rose-200',
      icon: AlertTriangle,
    },
    // Verification statuses
    VERIFIED: {
      label: 'Verified',
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: ShieldCheck,
    },
    PENDING_VERIFICATION: {
      label: 'Pending Verification',
      bg: 'bg-amber-50 text-amber-700 border-amber-200',
      icon: Clock,
    },
    PENDING: {
      label: 'Pending',
      bg: 'bg-amber-50 text-amber-700 border-amber-200',
      icon: Clock,
    },
    APPROVED: {
      label: 'Approved',
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: CheckCircle2,
    },
    REJECTED: {
      label: 'Rejected',
      bg: 'bg-rose-50 text-rose-700 border-rose-200',
      icon: ShieldAlert,
    },
    NEEDS_CORRECTION: {
      label: 'Needs Correction',
      bg: 'bg-orange-50 text-orange-700 border-orange-200',
      icon: AlertTriangle,
    },
    ACTIVE: {
      label: 'Active',
      bg: 'bg-blue-50 text-blue-700 border-blue-200',
      icon: CheckCircle2,
    },
    COMPLETED: {
      label: 'Completed',
      bg: 'bg-teal-50 text-teal-700 border-teal-200',
      icon: CheckCircle2,
    },
  };

  const config = configs[normalized] || {
    label: status.replace(/_/g, ' '),
    bg: 'bg-slate-100 text-slate-700 border-slate-200',
    icon: Clock,
  };

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${config.bg} ${className}`}
    >
      <Icon className="w-3.5 h-3.5" />
      {config.label}
    </span>
  );
};
