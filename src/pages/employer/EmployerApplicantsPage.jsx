import React, { useState, useMemo } from 'react';
import {
  Search,
  Sparkles,
  FileText,
  Eye,
  X,
  CheckCircle2,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { StatusBadge, Badge } from '../../components/ui/Badge';
import { computeJobMatch, formatDateShort } from '../../utils/aiMatcher';

export function EmployerApplicantsPage() {
  const {
    currentUser,
    companies,
    jobs,
    applications,
    users,
    updateApplicationStatus,
  } = usePortal();

  const myCompany = companies.find((c) => c.id === currentUser?.companyId) || companies[0];
  const myJobs = jobs.filter((j) => j.companyId === myCompany?.id);
  const myJobIds = new Set(myJobs.map((j) => j.id));

  const [jobFilter, setJobFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [inspectApp, setInspectApp] = useState(null);
  const [interviewNote, setInterviewNote] = useState('');

  const enrichedApps = useMemo(() => {
    return applications
      .filter((a) => myJobIds.has(a.jobId))
      .map((app) => {
        const candidate = users.find((u) => u.id === app.applicantId);
        const job = myJobs.find((j) => j.id === app.jobId);
        const match = computeJobMatch(
          candidate?.skills || [],
          `${candidate?.headline || ''} ${candidate?.bio || ''}`,
          job || {}
        );
        return { app, candidate, job, match };
      })
      .filter(({ app, candidate }) => {
        if (jobFilter !== 'All' && app.jobId !== jobFilter) return false;
        if (statusFilter !== 'All' && app.status !== statusFilter) return false;
        if (search.trim()) {
          const q = search.trim().toLowerCase();
          const hay = `${candidate?.name} ${candidate?.headline} ${(candidate?.skills || []).join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => b.match.percentage - a.match.percentage);
  }, [applications, myJobIds, users, myJobs, jobFilter, statusFilter, search]);

  return (
    <PortalShell
      role="employer"
      title="Applicants"
      subtitle="Review candidate profiles, inspect resumes, and update application stages."
    >
      <div className="panel-card p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-5 flex items-center gap-2 rounded-xl bg-[#E4ECF4] border border-[#C8D6E5] px-3 py-2">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search candidate name or skill..."
            className="w-full bg-transparent text-xs text-[#0F1E36] placeholder-slate-400 focus:outline-none"
          />
        </div>
        <div className="md:col-span-4">
          <select
            value={jobFilter}
            onChange={(e) => setJobFilter(e.target.value)}
            className="input-field text-xs py-2"
          >
            <option value="All">All Company Jobs</option>
            {myJobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field text-xs py-2"
          >
            {['All', 'Pending', 'Shortlisted', 'Interview', 'Hired', 'Rejected'].map((s) => (
              <option key={s} value={s}>
                {s === 'All' ? 'All Statuses' : s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-3">
        {enrichedApps.length === 0 ? (
          <div className="panel-card p-10 text-center text-sm text-[#3B4F6B]">
            No applicants match your filter.
          </div>
        ) : (
          enrichedApps.map(({ app, candidate, job, match }) => (
            <div
              key={app.id}
              className="panel-card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#152B4D] text-xs font-bold text-slate-50">
                  {candidate?.avatarInitials || 'CA'}
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base font-bold text-[#0F1E36]">
                      {candidate?.name}
                    </h3>
                    <StatusBadge status={app.status} />
                    <Badge variant={match.tierColor} icon={Sparkles} className="font-mono">
                      {match.percentage}% Fit
                    </Badge>
                  </div>
                  <p className="text-xs text-[#3B4F6B]">
                    Applied for <strong className="text-[#1D4ED8]">{job?.title}</strong> ·{' '}
                    {formatDateShort(app.appliedAt)}
                  </p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {(candidate?.skills || []).slice(0, 5).map((s) => (
                      <span
                        key={s}
                        className="rounded-md bg-[#E4ECF4] border border-[#C8D6E5] px-2 py-0.5 text-[10.5px] text-[#3B4F6B]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setInspectApp({ app, candidate, job, match });
                    setInterviewNote(app.interviewNote || '');
                  }}
                  className="btn-secondary py-2 px-3 text-xs"
                >
                  <Eye className="h-3.5 w-3.5" /> View Profile &amp; CV
                </button>

                <select
                  value={app.status}
                  onChange={(e) => updateApplicationStatus(app.id, e.target.value)}
                  className="input-field w-36 py-2 text-xs font-semibold"
                  aria-label={`Change status for ${candidate?.name}`}
                >
                  <option value="Pending">1. Pending</option>
                  <option value="Shortlisted">2. Shortlisted</option>
                  <option value="Interview">3. Interview</option>
                  <option value="Hired">4. Hired</option>
                  <option value="Rejected">4. Rejected</option>
                </select>
              </div>
            </div>
          ))
        )}
      </div>

      {inspectApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#E4ECF4]/45 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="panel-card w-full max-w-2xl p-6 space-y-5 animate-fade-in my-8">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#152B4D] text-slate-50 font-bold">
                  {inspectApp.candidate?.avatarInitials}
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-[#0F1E36]">
                    {inspectApp.candidate?.name}
                  </h3>
                  <p className="text-xs text-[#3B4F6B]">
                    {inspectApp.candidate?.headline} · {inspectApp.candidate?.location}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectApp(null)}
                className="p-1.5 text-slate-400 hover:text-[#3B4F6B]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl bg-[#E4ECF4] border border-[#C8D6E5] p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#0D9488] flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" /> Skill Match for {inspectApp.job?.title}
                </span>
                <span className="font-mono text-sm font-bold text-[#0F1E36]">
                  {inspectApp.match.percentage}%
                </span>
              </div>
              <p className="text-xs text-[#3B4F6B]">{inspectApp.candidate?.bio}</p>
            </div>

            {inspectApp.candidate?.cvFile && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <FileText className="h-4 w-4 text-[#125236]" />
                  <span className="text-xs font-semibold text-[#0F1E36]">
                    {inspectApp.candidate.cvFile.name}
                  </span>
                </div>
                <span className="text-[11px] text-[#125236]">
                  {inspectApp.candidate.cvFile.size}
                </span>
              </div>
            )}

            {inspectApp.app.coverNote && (
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#3B4F6B]">Applicant Note</p>
                <p className="text-xs text-[#283B54] bg-[#E4ECF4] rounded-xl p-3 border border-[#C8D6E5]">
                  {inspectApp.app.coverNote}
                </p>
              </div>
            )}

            <div className="space-y-2 pt-2 border-t border-[#C8D6E5]">
              <label className="text-xs font-semibold text-[#3B4F6B]">
                Interview Schedule / Note for Candidate
              </label>
              <input
                value={interviewNote}
                onChange={(e) => setInterviewNote(e.target.value)}
                placeholder="e.g. Video interview scheduled for Dec 18 at 2:00 PM"
                className="input-field text-xs"
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {['Shortlisted', 'Interview', 'Hired', 'Rejected'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    updateApplicationStatus(inspectApp.app.id, st, interviewNote);
                    setInspectApp(null);
                  }}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold border transition-colors ${
                    st === 'Rejected'
                      ? 'bg-[#FADDDD] border-[#E89D9D] text-[#881B1B] hover:bg-[#FECACA]'
                      : st === 'Hired'
                      ? 'bg-[#D6EFEA] border-[#82CCC4] text-[#125236] hover:bg-[#DCEFEA]'
                      : 'bg-[#EBF1F7] border-[#C8D6E5] text-[#152B4D] hover:bg-[#DCEFEA] hover:border-[#0D9488]'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 inline mr-1" />
                  Move to {st}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </PortalShell>
  );
}
