import React from 'react';
import {
  Briefcase,
  Users,
  Sparkles,
  CheckCircle2,
  PlusCircle,
  ArrowRight,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { StatusBadge } from '../../components/ui/Badge';
import { formatDateShort } from '../../utils/aiMatcher';

export function EmployerDashboardPage() {
  const { currentUser, companies, jobs, applications, users, navigate } = usePortal();

  const myCompany = companies.find((c) => c.id === currentUser?.companyId) || companies[0];
  const myJobs = jobs.filter((j) => j.companyId === myCompany?.id);
  const myJobIds = new Set(myJobs.map((j) => j.id));
  const myApps = applications.filter((a) => myJobIds.has(a.jobId));

  const activeCount = myJobs.filter((j) => j.status === 'Active').length;
  const shortlistedCount = myApps.filter((a) =>
    ['Shortlisted', 'Interview'].includes(a.status)
  ).length;
  const hiredCount = myApps.filter((a) => a.status === 'Hired').length;

  const funnel = [
    { label: 'Pending Review', count: myApps.filter((a) => a.status === 'Pending').length, color: 'bg-[#D97706]' },
    { label: 'Shortlisted', count: myApps.filter((a) => a.status === 'Shortlisted').length, color: 'bg-[#0D9488]' },
    { label: 'Interview Stage', count: myApps.filter((a) => a.status === 'Interview').length, color: 'bg-[#0284C7]' },
    { label: 'Hired', count: hiredCount, color: 'bg-[#16A34A]' },
  ];
  const maxFunnel = Math.max(1, ...funnel.map((f) => f.count));

  return (
    <PortalShell
      role="employer"
      title={`${myCompany?.name || 'Employer'} Workspace`}
      subtitle="Manage your open roles, review applicants, and track hiring progress."
      actions={
        <button
          type="button"
          onClick={() => navigate('employer-post')}
          className="btn-primary text-xs"
        >
          <PlusCircle className="h-4 w-4" /> Post New Job
        </button>
      }
    >
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="panel-card p-5 space-y-1.5">
          <div className="flex items-center justify-between text-[#3B4F6B]">
            <span className="text-xs font-medium">Active Jobs</span>
            <Briefcase className="h-4 w-4 text-[#1D4ED8]" />
          </div>
          <p className="font-mono text-2xl font-bold text-[#0F1E36]">{activeCount}</p>
          <p className="text-[11px] text-[#3B4F6B]">{myJobs.length} total postings</p>
        </div>

        <div className="panel-card p-5 space-y-1.5">
          <div className="flex items-center justify-between text-[#3B4F6B]">
            <span className="text-xs font-medium">Total Applicants</span>
            <Users className="h-4 w-4 text-[#1D4ED8]" />
          </div>
          <p className="font-mono text-2xl font-bold text-[#1D4ED8]">{myApps.length}</p>
          <p className="text-[11px] text-[#3B4F6B]">Candidates in pipeline</p>
        </div>

        <div className="panel-card p-5 space-y-1.5">
          <div className="flex items-center justify-between text-[#3B4F6B]">
            <span className="text-xs font-medium">Shortlisted / Interview</span>
            <Sparkles className="h-4 w-4 text-[#6B4205]" />
          </div>
          <p className="font-mono text-2xl font-bold text-[#6B4205]">{shortlistedCount}</p>
          <p className="text-[11px] text-[#3B4F6B]">Active evaluations</p>
        </div>

        <div className="panel-card p-5 space-y-1.5">
          <div className="flex items-center justify-between text-[#3B4F6B]">
            <span className="text-xs font-medium">Hires Completed</span>
            <CheckCircle2 className="h-4 w-4 text-[#125236]" />
          </div>
          <p className="font-mono text-2xl font-bold text-[#125236]">{hiredCount}</p>
          <p className="text-[11px] text-[#3B4F6B]">Offers accepted</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 panel-card p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#0F1E36]">Hiring Stages</h2>
          <div className="space-y-3.5">
            {funnel.map((stage) => (
              <div key={stage.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#3B4F6B] font-medium">{stage.label}</span>
                  <span className="font-mono font-bold text-[#0F1E36]">{stage.count}</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#E4ECF4] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${stage.color}`}
                    style={{ width: `${Math.max(8, (stage.count / maxFunnel) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 panel-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#0F1E36]">Recent Applicants</h2>
            <button
              type="button"
              onClick={() => navigate('employer-applicants')}
              className="text-xs font-semibold text-[#1D4ED8] hover:text-[#1D4ED8] inline-flex items-center gap-1"
            >
              Manage All <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="divide-y divide-[#EBF1F7]">
            {myApps.slice(0, 4).map((app) => {
              const candidate = users.find((u) => u.id === app.applicantId);
              const job = myJobs.find((j) => j.id === app.jobId);
              return (
                <div key={app.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0284C7] text-xs font-bold text-slate-50">
                      {candidate?.avatarInitials || 'CA'}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0F1E36] truncate">
                        {candidate?.name}
                      </p>
                      <p className="text-xs text-[#3B4F6B] truncate">
                        {job?.title} · {formatDateShort(app.appliedAt)}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={app.status} />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
