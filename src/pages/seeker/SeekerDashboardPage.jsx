import React from 'react';
import {
  Send,
  Sparkles,
  Bookmark,
  CheckCircle2,
  ArrowRight,
  FileText,
  UserCheck,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { JobCard } from '../../components/ui/JobCard';
import { StatusStepper } from '../../components/ui/StatusStepper';
import { Badge } from '../../components/ui/Badge';

export function SeekerDashboardPage() {
  const {
    currentUser,
    jobs,
    companies,
    applications,
    savedJobIds,
    navigate,
    getMatchForJob,
  } = usePortal();

  const myApps = applications.filter((a) => a.applicantId === currentUser?.id);
  const shortlistedOrInterview = myApps.filter((a) =>
    ['Shortlisted', 'Interview', 'Hired'].includes(a.status)
  ).length;

  const activeJobs = jobs.filter((j) => j.status === 'Active');
  const rankedJobs = [...activeJobs]
    .map((j) => ({ job: j, match: getMatchForJob(j) }))
    .sort((a, b) => b.match.percentage - a.match.percentage);

  const avgMatch = rankedJobs.length
    ? Math.round(
        rankedJobs.slice(0, 5).reduce((sum, item) => sum + item.match.percentage, 0) /
          Math.min(5, rankedJobs.length)
      )
    : 0;

  const checks = [
    Boolean(currentUser?.headline),
    Boolean(currentUser?.bio),
    (currentUser?.skills?.length || 0) >= 3,
    (currentUser?.education?.length || 0) >= 1,
    (currentUser?.experience?.length || 0) >= 1,
    Boolean(currentUser?.cvFile),
  ];
  const completionPct = Math.round((checks.filter(Boolean).length / checks.length) * 100);

  const latestApp = myApps[0];
  const latestJob = latestApp ? jobs.find((j) => j.id === latestApp.jobId) : null;
  const latestCompany = latestJob ? companies.find((c) => c.id === latestJob.companyId) : null;

  return (
    <PortalShell
      role="seeker"
      title={`Welcome back, ${currentUser?.name?.split(' ')[0] || 'there'}`}
      subtitle="Track your applications, inspect skill recommendations, and keep your CV ready."
      actions={
        <>
          <button type="button" onClick={() => navigate('jobs')} className="btn-secondary text-xs">
            Browse Jobs
          </button>
          <button type="button" onClick={() => navigate('seeker-cv')} className="btn-primary text-xs">
            <FileText className="h-4 w-4" /> Open CV Builder
          </button>
        </>
      }
    >
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="panel-card p-5 space-y-1.5">
          <div className="flex items-center justify-between text-[#3B4F6B]">
            <span className="text-xs font-medium">Applications Sent</span>
            <Send className="h-4 w-4 text-[#1D4ED8]" />
          </div>
          <p className="font-mono text-2xl font-bold text-[#0F1E36]">{myApps.length}</p>
          <p className="text-[11px] text-[#3B4F6B]">Submitted roles</p>
        </div>

        <div className="panel-card p-5 space-y-1.5">
          <div className="flex items-center justify-between text-[#3B4F6B]">
            <span className="text-xs font-medium">Shortlisted / Interview</span>
            <CheckCircle2 className="h-4 w-4 text-[#125236]" />
          </div>
          <p className="font-mono text-2xl font-bold text-[#125236]">{shortlistedOrInterview}</p>
          <p className="text-[11px] text-[#3B4F6B]">Progressed beyond screening</p>
        </div>

        <div className="panel-card p-5 space-y-1.5">
          <div className="flex items-center justify-between text-[#3B4F6B]">
            <span className="text-xs font-medium">Saved Jobs</span>
            <Bookmark className="h-4 w-4 text-[#6B4205]" />
          </div>
          <p className="font-mono text-2xl font-bold text-[#0F1E36]">{savedJobIds.length}</p>
          <p className="text-[11px] text-[#3B4F6B]">Bookmarked openings</p>
        </div>

        <div className="panel-card p-5 space-y-1.5">
          <div className="flex items-center justify-between text-[#3B4F6B]">
            <span className="text-xs font-medium">Avg Skill Match</span>
            <Sparkles className="h-4 w-4 text-[#0D9488]" />
          </div>
          <p className="font-mono text-2xl font-bold text-[#0D9488]">{avgMatch}%</p>
          <p className="text-[11px] text-[#3B4F6B]">Across {currentUser?.skills?.length || 0} skills</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 panel-card p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8]">
                <UserCheck className="h-4 w-4" /> Profile Completeness
              </span>
              <span className="font-mono text-sm font-bold text-[#0F1E36]">{completionPct}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#E4ECF4] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#0284C7]"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <p className="text-xs text-[#3B4F6B] leading-relaxed">
              {completionPct === 100
                ? 'Your profile and CV are complete for skill matching and employer review.'
                : 'Add skills, education, or upload a CV to strengthen your applications.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('seeker-profile')}
            className="btn-secondary w-full text-xs"
          >
            Edit Profile &amp; Skills
          </button>
        </div>

        <div className="lg:col-span-8 panel-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-[#0F1E36]">
                Latest Application Progress
              </h2>
              {latestJob && (
                <p className="text-xs text-[#3B4F6B]">
                  {latestJob.title} · {latestCompany?.name}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => navigate('seeker-applications')}
              className="text-xs font-semibold text-[#1D4ED8] hover:text-[#1D4ED8] inline-flex items-center gap-1"
            >
              All Applications <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {latestApp ? (
            <StatusStepper status={latestApp.status} />
          ) : (
            <div className="rounded-xl bg-[#E4ECF4] p-4 text-xs text-[#3B4F6B]">
              You have not applied to any roles yet. Explore recommended openings below.
            </div>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-lg font-bold text-[#0F1E36]">
              Recommended for You
            </h2>
            <Badge variant="cyan" icon={Sparkles}>
              Based on your skills
            </Badge>
          </div>
          <button
            type="button"
            onClick={() => navigate('seeker-ai')}
            className="text-xs font-semibold text-[#1D4ED8] hover:text-[#1D4ED8]"
          >
            View Skill Insights →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rankedJobs.slice(0, 4).map(({ job }) => (
            <JobCard key={job.id} job={job} compact />
          ))}
        </div>
      </div>
    </PortalShell>
  );
}
