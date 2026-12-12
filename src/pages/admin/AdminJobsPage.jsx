import React, { useState } from 'react';
import { CheckCircle2, XCircle, Trash2 } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { AdminShell } from '../../components/layout/AdminShell';
import { StatusBadge } from '../../components/ui/Badge';
import { formatDateShort } from '../../utils/aiMatcher';

export function AdminJobsPage() {
  const { jobs, companies, adminModerateJob, adminDeleteJob } = usePortal();
  const [filter, setFilter] = useState('All');

  const filtered = filter === 'All' ? jobs : jobs.filter((j) => j.status === filter);

  return (
    <AdminShell
      title="Job Postings Moderation"
      subtitle="Approve new job submissions, reject policy violations, or remove fraudulent listings."
    >
      <div className="flex flex-wrap gap-2">
        {['All', 'Pending Approval', 'Active', 'Closed', 'Rejected'].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold border transition-colors ${
              filter === st
                ? 'bg-[#0F1E36] text-[#F8FAFC] border-[#0F1E36]'
                : 'bg-[#F6F9FC] text-[#3B4F6B] border-[#C8D6E5] hover:border-slate-300'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((job) => {
          const company = companies.find((c) => c.id === job.companyId);
          return (
            <div
              key={job.id}
              className="admin-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-base font-bold text-[#0F1E36]">{job.title}</h3>
                  <StatusBadge status={job.status} />
                </div>
                <p className="text-xs text-[#3B4F6B]">
                  {company?.name} · {job.category} · Posted {formatDateShort(job.postedAt)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {job.status !== 'Active' && (
                  <button
                    type="button"
                    onClick={() => adminModerateJob(job.id, 'Active')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 hover:bg-[#DCEFEA] border border-emerald-200 px-3 py-2 text-xs font-semibold text-[#125236]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                  </button>
                )}
                {job.status !== 'Rejected' && (
                  <button
                    type="button"
                    onClick={() => adminModerateJob(job.id, 'Rejected')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 hover:bg-[#D97706]/25 border border-amber-200 px-3 py-2 text-xs font-semibold text-[#F5EFE6]"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Reject
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => adminDeleteJob(job.id)}
                  className="btn-secondary py-2 px-3 text-xs text-[#881B1B]"
                  title="Delete permanently"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </AdminShell>
  );
}
