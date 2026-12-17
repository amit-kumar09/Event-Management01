import {AlertCircle, CheckCircle2, Clock, XCircle} from 'lucide-react';
import type {BookingStatus, PaymentStatus} from '../types.ts';

export function BookingStatusLabel({status}: {status: BookingStatus}) {
  switch (status) {
    case 'Confirmed':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Confirmed
        </span>
      );
    case 'In Progress':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8]">
          <Clock className="w-3.5 h-3.5" />
          In Progress
        </span>
      );
    case 'Completed':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E]">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Completed
        </span>
      );
    case 'Cancelled':
    case 'Rejected':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C]">
          <XCircle className="w-3.5 h-3.5" />
          {status}
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309]">
          <AlertCircle className="w-3.5 h-3.5" />
          Pending
        </span>
      );
  }
}

export function PaymentStatusLabel({status}: {status: PaymentStatus}) {
  switch (status) {
    case 'Paid':
      return <span className="text-xs font-semibold text-[#15803D]">Paid</span>;
    case 'Partially Paid':
      return <span className="text-xs font-semibold text-[#B45309]">Partially Paid</span>;
    case 'Refunded':
      return <span className="text-xs font-semibold text-[#4B5563]">Refunded</span>;
    default:
      return <span className="text-xs font-semibold text-[#B91C1C]">Unpaid</span>;
  }
}
