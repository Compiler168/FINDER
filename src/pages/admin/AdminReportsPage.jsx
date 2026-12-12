import React from 'react';
import { CheckCircle2, XCircle, Flag } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { AdminShell } from '../../components/layout/AdminShell';
import { StatusBadge, Badge } from '../../components/ui/Badge';
import { formatDateShort } from '../../utils/aiMatcher';

export function AdminReportsPage() {
  const { reports, adminResolveReport } = usePortal();

  return (
    <AdminShell
      title="Reports & Safety"
      subtitle="Review reported listings or accounts and resolve or dismiss flags."
    >
      <div className="space-y-4">
        {reports.map((rep) => (
          <div
            key={rep.id}
            className="admin-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Flag className="h-4 w-4 text-[#881B1B]" />
                <h3 className="font-display text-base font-bold text-[#0F1E36]">
                  {rep.targetTitle}
                </h3>
                <Badge variant={rep.severity === 'High' ? 'rose' : 'amber'}>
                  {rep.severity} Severity
                </Badge>
                <StatusBadge status={rep.status} />
              </div>
              <p className="text-xs text-[#3B4F6B]">{rep.reason}</p>
              <p className="text-[11px] text-[#3B4F6B]">
                Type: {rep.targetType} · Reported by {rep.reportedBy} ·{' '}
                {formatDateShort(rep.createdAt)}
              </p>
            </div>

            {rep.status === 'Open' && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => adminResolveReport(rep.id, 'Resolved')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 hover:bg-[#DCEFEA] border border-emerald-200 px-3 py-2 text-xs font-semibold text-[#125236]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Mark Resolved
                </button>
                <button
                  type="button"
                  onClick={() => adminResolveReport(rep.id, 'Dismissed')}
                  className="btn-secondary py-2 px-3 text-xs"
                >
                  <XCircle className="h-3.5 w-3.5" /> Dismiss
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
