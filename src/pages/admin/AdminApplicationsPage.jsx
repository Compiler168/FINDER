import React, { useState, useMemo } from 'react';
import { CheckCircle2, XCircle, Eye, Search, FileText, X } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { AdminShell } from '../../components/layout/AdminShell';
import { StatusBadge, Badge } from '../../components/ui/Badge';
import { formatDateShort } from '../../utils/aiMatcher';

const STAGES = ['Pending', 'Shortlisted', 'Interview', 'Hired', 'Rejected'];

export function AdminApplicationsPage() {
  const { applications, jobs, companies, users, updateApplicationStatus } = usePortal();

  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [inspectItem, setInspectItem] = useState(null);
  const [interviewNote, setInterviewNote] = useState('');
  const [busyId, setBusyId] = useState(null);

  const filtered = useMemo(() => {
    return applications.filter((app) => {
      if (statusFilter !== 'All' && app.status !== statusFilter) return false;
      if (search.trim()) {
        const candidate = users.find((u) => u.id === app.applicantId);
        const job = jobs.find((j) => j.id === app.jobId);
        const company = companies.find((c) => c.id === job?.companyId);
        const hay = `${candidate?.name || ''} ${candidate?.email || ''} ${job?.title || ''} ${company?.name || ''}`.toLowerCase();
        if (!hay.includes(search.trim().toLowerCase())) return false;
      }
      return true;
    });
  }, [applications, users, jobs, companies, statusFilter, search]);

  const handleStageChange = async (appId, nextStatus, note) => {
    setBusyId(appId);
    try {
      await updateApplicationStatus(appId, nextStatus, note);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AdminShell
      title="Applications Monitor"
      subtitle="Platform-wide review, stage approval, and moderation of candidate applications."
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {['All', ...STAGES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold border transition-colors ${
                statusFilter === st
                  ? 'bg-[#0F1E36] text-[#F8FAFC] border-[#0F1E36]'
                  : 'bg-[#F6F9FC] text-[#3B4F6B] border-[#C8D6E5] hover:border-[#0D9488]/60'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="w-full md:w-72 flex items-center gap-2 rounded-xl bg-[#F6F9FC] border border-[#C8D6E5] px-3 py-2">
          <Search className="h-4 w-4 text-[#1D4ED8] shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search candidate, job, company..."
            className="w-full bg-transparent text-xs text-[#0F1E36] placeholder-[#60748E] focus:outline-none"
          />
        </div>
      </div>

      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#C8D6E5] text-[11px] uppercase tracking-wider text-[#3B4F6B] bg-[#EBF1F7]">
                <th className="px-5 py-3.5">Candidate</th>
                <th className="px-5 py-3.5">Job Role</th>
                <th className="px-5 py-3.5">Company</th>
                <th className="px-5 py-3.5">Applied Date</th>
                <th className="px-5 py-3.5">Stage</th>
                <th className="px-5 py-3.5 text-right">Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D6E1ED] text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[#3B4F6B]">
                    No applications match the selected filter.
                  </td>
                </tr>
              ) : (
                filtered.map((app) => {
                  const candidate = users.find((u) => u.id === app.applicantId);
                  const job = jobs.find((j) => j.id === app.jobId);
                  const company = companies.find((c) => c.id === job?.companyId);
                  const isBusy = busyId === app.id;
                  const nextApproveStatus =
                    app.status === 'Pending' || app.status === 'Rejected'
                      ? 'Shortlisted'
                      : 'Hired';

                  return (
                    <tr key={app.id} className="hover:bg-[#EBF1F7]/65">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#0F1E36]">
                          {candidate?.name || 'Candidate'}
                        </p>
                        {candidate?.email && (
                          <p className="text-[11px] text-[#60748E]">{candidate.email}</p>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-[#3B4F6B] font-medium">
                        {job?.title || 'Job'}
                      </td>
                      <td className="px-5 py-3.5 text-[#3B4F6B]">{company?.name || 'Company'}</td>
                      <td className="px-5 py-3.5 text-[#3B4F6B] font-mono">
                        {formatDateShort(app.appliedAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          {app.status !== 'Hired' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleStageChange(app.id, nextApproveStatus)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#D6EFEA] hover:bg-[#DCEFEA] border border-[#82CCC4] px-2.5 py-1.5 text-[11px] font-semibold text-[#125236] disabled:opacity-50"
                              title={`Move to ${nextApproveStatus}`}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {app.status === 'Pending' || app.status === 'Rejected'
                                ? 'Approve'
                                : 'Mark Hired'}
                            </button>
                          )}

                          {app.status !== 'Rejected' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleStageChange(app.id, 'Rejected')}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#FADDDD] hover:bg-[#FECACA] border border-[#E89D9D] px-2.5 py-1.5 text-[11px] font-semibold text-[#881B1B] disabled:opacity-50"
                              title="Reject application"
                            >
                              <XCircle className="h-3.5 w-3.5" /> Reject
                            </button>
                          )}

                          <select
                            aria-label={`Change stage for ${candidate?.name || 'application'}`}
                            value={app.status}
                            disabled={isBusy}
                            onChange={(e) => handleStageChange(app.id, e.target.value)}
                            className="rounded-lg bg-[#F6F9FC] border border-[#C8D6E5] px-2 py-1.5 text-[11px] font-medium text-[#0F1E36] focus:outline-none focus:border-[#0D9488]"
                          >
                            {STAGES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            onClick={() => {
                              setInspectItem({ app, candidate, job, company });
                              setInterviewNote(app.interviewNote || '');
                            }}
                            className="btn-secondary py-1.5 px-2.5 text-[11px]"
                            title="Inspect application details"
                          >
                            <Eye className="h-3.5 w-3.5" /> Review
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {inspectItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1E36]/60 backdrop-blur-sm p-4">
          <div className="panel-card w-full max-w-xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-[#0F1E36]">
                  {inspectItem.candidate?.name || 'Candidate'}
                </h3>
                <p className="text-xs text-[#3B4F6B]">
                  {inspectItem.job?.title} · {inspectItem.company?.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectItem(null)}
                className="text-[#3B4F6B] hover:text-[#0F1E36]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={inspectItem.app.status} />
              <span className="text-xs text-[#3B4F6B]">
                Applied {formatDateShort(inspectItem.app.appliedAt)}
              </span>
            </div>

            <div className="rounded-xl bg-[#E4ECF4] border border-[#C8D6E5] p-3.5 space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#3B4F6B]">
                Cover Note
              </p>
              <p className="text-xs text-[#0F1E36] leading-relaxed">
                {inspectItem.app.coverNote || 'No cover note provided.'}
              </p>
            </div>

            {inspectItem.candidate?.skills?.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[#3B4F6B]">Candidate Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {inspectItem.candidate.skills.map((sk) => (
                    <Badge key={sk} variant="cyan">
                      {sk}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {inspectItem.candidate?.cvFile?.name && (
              <div className="rounded-xl bg-[#D6EFEA] border border-[#82CCC4] p-3 flex items-center gap-2.5 text-xs">
                <FileText className="h-4 w-4 text-[#0D9488] shrink-0" />
                <span className="font-medium text-[#0F1E36] truncate">
                  {inspectItem.candidate.cvFile.name}
                </span>
              </div>
            )}

            <div className="space-y-2 pt-2 border-t border-[#C8D6E5]">
              <label className="text-xs font-semibold text-[#3B4F6B]">
                Admin / Interview Note for Candidate
              </label>
              <input
                value={interviewNote}
                onChange={(e) => setInterviewNote(e.target.value)}
                placeholder="Optional note visible to applicant..."
                className="input-field text-xs"
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {['Shortlisted', 'Interview', 'Hired', 'Rejected'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={async () => {
                    await handleStageChange(inspectItem.app.id, st, interviewNote);
                    setInspectItem(null);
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
    </AdminShell>
  );
}
