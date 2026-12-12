import React, { useState } from 'react';
import { ClipboardList, Trash2, ArrowUpRight, Calendar } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { StatusStepper } from '../../components/ui/StatusStepper';
import { StatusBadge, CompanyAvatar } from '../../components/ui/Badge';
import { formatDateShort } from '../../utils/aiMatcher';

export function SeekerApplicationsPage() {
  const { currentUser, applications, jobs, companies, withdrawApplication, navigate } =
    usePortal();
  const [filter, setFilter] = useState('All');

  const myApps = applications.filter((a) => a.applicantId === currentUser?.id);
  const filtered =
    filter === 'All' ? myApps : myApps.filter((a) => a.status === filter);

  return (
    <PortalShell
      role="seeker"
      title="My Applications"
      subtitle="Follow each application from submission through shortlist, interview, and final decision."
    >
      <div className="flex flex-wrap items-center gap-2">
        {['All', 'Pending', 'Shortlisted', 'Interview', 'Hired', 'Rejected'].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold border transition-colors ${
              filter === st
                ? 'bg-[#0F1E36] text-[#F8FAFC] border-[#0F1E36]'
                : 'bg-[#F6F9FC] text-[#3B4F6B] border-[#C8D6E5] hover:border-[#0D9488]/50'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="panel-card p-10 text-center space-y-3">
          <ClipboardList className="h-10 w-10 text-slate-400 mx-auto" />
          <h3 className="font-display text-lg font-bold text-[#0F1E36]">
            No applications in this stage
          </h3>
          <p className="text-sm text-[#3B4F6B]">
            Explore open roles and submit your profile when you&apos;re ready.
          </p>
          <button type="button" onClick={() => navigate('jobs')} className="btn-primary mx-auto">
            Browse Open Jobs
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((app) => {
            const job = jobs.find((j) => j.id === app.jobId);
            const company = companies.find((c) => c.id === job?.companyId);

            return (
              <div key={app.id} className="panel-card p-5 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <CompanyAvatar company={company} size="md" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-base sm:text-lg font-bold text-[#0F1E36]">
                          {job?.title || 'Job Role'}
                        </h3>
                        <StatusBadge status={app.status} />
                      </div>
                      <p className="text-xs text-[#3B4F6B] mt-0.5">
                        {company?.name} · Applied {formatDateShort(app.appliedAt)} · Updated{' '}
                        {formatDateShort(app.updatedAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => navigate('job-detail', { jobId: job?.id })}
                      className="btn-secondary py-1.5 px-3 text-xs"
                    >
                      View Job <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                    {app.status === 'Pending' && (
                      <button
                        type="button"
                        onClick={() => withdrawApplication(app.id)}
                        className="btn-secondary py-1.5 px-3 text-xs text-[#881B1B] hover:border-rose-300"
                        title="Withdraw application"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <StatusStepper status={app.status} />

                {app.interviewNote && (
                  <div className="rounded-xl bg-teal-50 border border-teal-200 px-4 py-3 flex items-start gap-2.5 text-xs text-[#3B4F6B]">
                    <Calendar className="h-4 w-4 text-[#0D9488] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold">Interview Note: </span>
                      {app.interviewNote}
                    </div>
                  </div>
                )}

                {app.coverNote && (
                  <div className="rounded-xl bg-[#E4ECF4] border border-[#C8D6E5] px-4 py-3 text-xs text-[#3B4F6B]">
                    <span className="font-semibold text-[#3B4F6B]">Your Note: </span>
                    {app.coverNote}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </PortalShell>
  );
}
