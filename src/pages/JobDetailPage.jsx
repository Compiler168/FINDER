import React, { useState } from 'react';
import {
  ArrowLeft,
  MapPin,
  Briefcase,
  Calendar,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Bookmark,
  Flag,
  Send,
  BadgeCheck,
  Building2,
  Plus,
  FileText,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { formatSalary, formatDateShort } from '../utils/aiMatcher';
import { Badge, CompanyAvatar } from '../components/ui/Badge';
import { StatusStepper } from '../components/ui/StatusStepper';

export function JobDetailPage() {
  const {
    jobs,
    companies,
    selectedJobId,
    navigate,
    savedJobIds,
    toggleSaveJob,
    applyToJob,
    applications,
    currentUser,
    getMatchForJob,
    updateSeekerProfile,
    submitReport,
  } = usePortal();

  const job = jobs.find((j) => j.id === selectedJobId) || jobs[0];
  const company = companies.find((c) => c.id === job?.companyId);
  const match = currentUser?.role === 'seeker' && job ? getMatchForJob(job) : null;

  const [applyOpen, setApplyOpen] = useState(false);
  const [coverNote, setCoverNote] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');

  if (!job) return null;

  const isSaved = savedJobIds.includes(job.id);
  const existingApp =
    currentUser?.role === 'seeker'
      ? applications.find((a) => a.jobId === job.id && a.applicantId === currentUser.id)
      : null;

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    const ok = await applyToJob(job.id, coverNote);
    if (ok) {
      setApplyOpen(false);
      setCoverNote('');
    }
  };

  const handleReportSubmit = (e) => {
    e.preventDefault();
    if (!reportReason.trim()) return;
    submitReport({
      targetType: 'Job Post',
      targetId: job.id,
      targetTitle: `${job.title} (${company?.name || ''})`,
      reason: reportReason.trim(),
      severity: 'Medium',
    });
    setReportOpen(false);
    setReportReason('');
  };

  const handleQuickAddSkill = (skill) => {
    if (!currentUser || currentUser.role !== 'seeker') return;
    const currentSkills = currentUser.skills || [];
    if (!currentSkills.includes(skill)) {
      updateSeekerProfile({ skills: [...currentSkills, skill] });
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fade-in">
      <button
        type="button"
        onClick={() => navigate('jobs')}
        className="btn-ghost text-xs sm:text-sm px-2"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Jobs
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="panel-card p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <CompanyAvatar company={company} size="lg" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate('company-detail', { companyId: company?.id })}
                      className="text-sm font-semibold text-[#1D4ED8] hover:text-[#1D4ED8] inline-flex items-center gap-1.5"
                    >
                      {company?.name}
                      {company?.verified && <BadgeCheck className="h-4 w-4 text-[#0D9488]" />}
                    </button>
                    <span className="text-slate-600">•</span>
                    <span className="text-xs text-[#3B4F6B]">{job.category}</span>
                  </div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F1E36] mt-1">
                    {job.title}
                  </h1>
                  <div className="mt-3 flex flex-wrap gap-2.5 text-xs text-[#283B54]">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#E4ECF4] px-2.5 py-1.5 border border-[#C8D6E5]">
                      <MapPin className="h-3.5 w-3.5 text-[#1D4ED8]" /> {job.location}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#E4ECF4] px-2.5 py-1.5 border border-[#C8D6E5]">
                      <Briefcase className="h-3.5 w-3.5 text-[#0D9488]" /> {job.type} ·{' '}
                      {job.workMode}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#E4ECF4] px-2.5 py-1.5 border border-[#C8D6E5]">
                      <Calendar className="h-3.5 w-3.5 text-[#0D9488]" /> Apply by{' '}
                      {formatDateShort(job.deadline)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleSaveJob(job.id)}
                  className={`btn-secondary py-2 px-3 text-xs ${
                    isSaved ? 'border-[#0D9488] text-[#0E4D47] bg-[#DCEFEA]' : ''
                  }`}
                >
                  <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-[#0D9488] text-[#0D9488]' : ''}`} />
                  {isSaved ? 'Saved' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  className="btn-secondary py-2 px-3 text-xs text-[#3B4F6B] hover:text-[#881B1B]"
                  title="Report job"
                >
                  <Flag className="h-4 w-4" />
                </button>
              </div>
            </div>

            {existingApp && (
              <div className="rounded-2xl bg-[#DCEFEA] border border-[#C8D6E5] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                    Your Application Progress
                  </p>
                  <span className="text-xs text-[#3B4F6B]">
                    Applied {formatDateShort(existingApp.appliedAt)}
                  </span>
                </div>
                <StatusStepper status={existingApp.status} />
                {existingApp.interviewNote && (
                  <p className="text-xs text-[#3B4F6B] bg-[#D6EFEA] border border-[#82CCC4] rounded-xl px-3 py-2">
                    {existingApp.interviewNote}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-2.5">
              <h2 className="font-display text-lg font-bold text-[#0F1E36]">About the Role</h2>
              <p className="text-sm sm:text-base text-[#3B4F6B] leading-relaxed">
                {job.description}
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-lg font-bold text-[#0F1E36]">Requirements</h2>
              <ul className="space-y-2.5">
                {job.requirements.map((req, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-[#283B54]">
                    <CheckCircle2 className="h-4 w-4 text-[#0D9488] mt-0.5 shrink-0" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-lg font-bold text-[#0F1E36]">Required Skills</h2>
              <div className="flex flex-wrap gap-2">
                {job.requiredSkills.map((skill) => {
                  const isMatched = match?.matchedSkills.includes(skill);
                  return (
                    <span
                      key={skill}
                      className={`rounded-xl px-3 py-1.5 text-xs font-medium border ${
                        isMatched
                          ? 'bg-[#D6EFEA] border-[#82CCC4] text-[#3B4F6B]'
                          : 'bg-[#E4ECF4] border-[#C8D6E5] text-[#283B54]'
                      }`}
                    >
                      {skill}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="lg:col-span-4 space-y-5">
          <div className="panel-card p-6 space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#3B4F6B]">
                Salary &amp; Level
              </p>
              <p className="font-mono text-2xl font-bold text-[#0F1E36] mt-1">
                {formatSalary(job.salaryMin, job.salaryMax, job.currency)}
              </p>
              <p className="text-xs text-[#3B4F6B] mt-1">
                {job.experienceLevel} · {job.applicantsCount} applicants
              </p>
            </div>

            {existingApp ? (
              <button
                type="button"
                onClick={() => navigate('seeker-applications')}
                className="btn-secondary w-full"
              >
                View Application Status
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setApplyOpen(true)}
                className="btn-primary w-full py-3"
              >
                <Send className="h-4 w-4" />
                <span>Apply Now</span>
              </button>
            )}
          </div>

          {match ? (
            <div className="panel-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#0D9488]" />
                  <h3 className="font-display text-sm font-bold text-[#0F1E36]">
                    Skill Compatibility
                  </h3>
                </div>
                <Badge variant={match.tierColor} className="font-mono font-bold">
                  {match.percentage}% · {match.tier}
                </Badge>
              </div>

              <div className="h-2 w-full rounded-full bg-[#E4ECF4] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#0D9488] to-[#0284C7]"
                  style={{ width: `${match.percentage}%` }}
                />
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-xs font-semibold text-[#0D9488] mb-1.5">
                    Matched Skills ({match.matchedSkills.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {match.matchedSkills.length ? (
                      match.matchedSkills.map((s) => (
                        <span
                          key={s}
                          className="rounded-lg bg-[#D6EFEA] border border-[#82CCC4] px-2 py-0.5 text-[11px] text-[#3B4F6B]"
                        >
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-[#3B4F6B]">None yet</span>
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#6B4205] mb-1.5">
                    Skills to Strengthen ({match.missingSkills.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {match.missingSkills.length ? (
                      match.missingSkills.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => handleQuickAddSkill(s)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#F5EFE6] border border-[#D97706]/70 px-2 py-0.5 text-[11px] text-[#F5EFE6] hover:bg-[#D97706]/25"
                        >
                          {s} <Plus className="h-3 w-3" />
                        </button>
                      ))
                    ) : (
                      <span className="text-xs text-[#125236]">
                        You match every listed core skill!
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="panel-card p-5 space-y-2.5 bg-[#EBF1F7]">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0F1E36]">
                <Sparkles className="h-4 w-4 text-[#0D9488]" /> Check your Skill Match
              </div>
              <p className="text-xs text-[#3B4F6B] leading-relaxed">
                Sign in with a Job Seeker account to see how your skills compare to this role.
              </p>
              <button
                type="button"
                onClick={() => navigate('auth')}
                className="btn-secondary w-full text-xs py-2"
              >
                Sign In to Check Fit
              </button>
            </div>
          )}

          {company && (
            <div className="panel-card p-6 space-y-4">
              <div className="flex items-center gap-3">
                <CompanyAvatar company={company} size="md" />
                <div>
                  <h3 className="font-display text-sm font-bold text-[#0F1E36] flex items-center gap-1.5">
                    {company.name}
                    {company.verified && <BadgeCheck className="h-4 w-4 text-[#0D9488]" />}
                  </h3>
                  <p className="text-xs text-[#3B4F6B]">{company.industry}</p>
                </div>
              </div>
              <p className="text-xs text-[#3B4F6B] leading-relaxed">{company.about}</p>
              <button
                type="button"
                onClick={() => navigate('company-detail', { companyId: company.id })}
                className="btn-secondary w-full text-xs"
              >
                <Building2 className="h-3.5 w-3.5 text-[#1D4ED8]" /> View Company Profile
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Apply Modal */}
      {applyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#E4ECF4]/45 backdrop-blur-sm p-4">
          <div className="panel-card w-full max-w-lg p-6 space-y-5 animate-fade-in">
            <div>
              <h3 className="font-display text-xl font-bold text-[#0F1E36]">Submit Application</h3>
              <p className="text-xs text-[#3B4F6B] mt-1">
                {job.title} at {company?.name}
              </p>
            </div>

            {currentUser?.role === 'seeker' ? (
              <form onSubmit={handleApplySubmit} className="space-y-4">
                <div className="rounded-xl bg-[#E4ECF4] border border-[#C8D6E5] p-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-[#1D4ED8]" />
                    <div>
                      <p className="text-xs font-semibold text-[#0F1E36]">
                        {currentUser.cvFile?.name || 'Finder Online CV Profile'}
                      </p>
                      <p className="text-[11px] text-[#3B4F6B]">
                        {currentUser.cvFile?.size || 'Attached automatically from your profile'}
                      </p>
                    </div>
                  </div>
                  <Badge variant="emerald">Ready</Badge>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#3B4F6B]">
                    Short Note to Employer
                  </label>
                  <textarea
                    rows={4}
                    value={coverNote}
                    onChange={(e) => setCoverNote(e.target.value)}
                    placeholder="Briefly share relevant experience or why you're excited about this role..."
                    className="input-field resize-none"
                    required
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setApplyOpen(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    <Send className="h-4 w-4" /> Submit Application
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-[#3B4F6B]">
                  Please sign in with a <strong className="text-[#0F1E36]">Job Seeker</strong>{' '}
                  account to apply for this position.
                </p>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setApplyOpen(false)}
                    className="btn-secondary"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setApplyOpen(false);
                      navigate('auth');
                    }}
                    className="btn-primary"
                  >
                    Sign In
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Report Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#E4ECF4]/45 backdrop-blur-sm p-4">
          <div className="panel-card w-full max-w-md p-6 space-y-4 animate-fade-in">
            <div className="flex items-center gap-2 text-[#881B1B]">
              <AlertTriangle className="h-5 w-5" />
              <h3 className="font-display text-lg font-bold text-[#0F1E36]">Report Job Posting</h3>
            </div>
            <form onSubmit={handleReportSubmit} className="space-y-4">
              <textarea
                rows={3}
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                placeholder="Tell us why this posting seems misleading or inappropriate..."
                className="input-field resize-none"
                required
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReportOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] px-4 py-2.5 text-sm font-semibold text-[#F8FAFC]"
                >
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
