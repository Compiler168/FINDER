import React from 'react';
import { CheckCircle2, XCircle, Clock, Sparkles, CalendarCheck } from 'lucide-react';

const STAGES = [
  { key: 'Pending', label: 'Pending', subtitle: 'Application received', icon: Clock },
  { key: 'Shortlisted', label: 'Shortlisted', subtitle: 'Profile selected', icon: Sparkles },
  { key: 'Interview', label: 'Interview', subtitle: 'Interview stage', icon: CalendarCheck },
  { key: 'Final', label: 'Decision', subtitle: 'Hired / Rejected', icon: CheckCircle2 },
];

export function StatusStepper({ status }) {
  const isRejected = status === 'Rejected';
  const isHired = status === 'Hired';

  const activeIndex =
    status === 'Pending'
      ? 0
      : status === 'Shortlisted'
      ? 1
      : status === 'Interview'
      ? 2
      : 3;

  return (
    <div className="w-full">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {STAGES.map((stage, idx) => {
          const isCompleted = idx < activeIndex || (idx === 3 && (isHired || isRejected));
          const isCurrent = idx === activeIndex && !isHired && !isRejected;
          const isFinalReject = idx === 3 && isRejected;
          const isFinalHire = idx === 3 && isHired;

          let Icon = stage.icon;
          if (isFinalReject) Icon = XCircle;
          if (isFinalHire) Icon = CheckCircle2;

          let boxStyle = 'bg-[#EBF1F7] border-[#C8D6E5] text-[#3B4F6B]';
          let iconStyle = 'bg-[#D3DFEC] text-[#3B4F6B]';

          if (isFinalReject) {
            boxStyle = 'bg-[#FADDDD] border-[#E89D9D] text-[#881B1B]';
            iconStyle = 'bg-[#F4BEBE] text-[#881B1B]';
          } else if (isFinalHire || isCompleted) {
            boxStyle = 'bg-[#D6EFEA] border-[#82CCC4] text-[#0E4D47]';
            iconStyle = 'bg-[#B3E2D9] text-[#0E4D47]';
          } else if (isCurrent) {
            boxStyle = 'bg-[#0F1E36] border-[#1D4ED8] text-[#F8FAFC] shadow-sm';
            iconStyle = 'bg-[#0D9488] text-[#F8FAFC]';
          }

          return (
            <div
              key={stage.key}
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 transition-all ${boxStyle}`}
            >
              <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${iconStyle}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate">
                  {idx === 3 && isHired
                    ? 'Hired'
                    : idx === 3 && isRejected
                    ? 'Rejected'
                    : `${idx + 1}. ${stage.label}`}
                </p>
                <p className="text-[11px] opacity-80 truncate">{stage.subtitle}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
