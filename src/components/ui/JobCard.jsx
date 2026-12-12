import React from 'react';
import {
  MapPin,
  Briefcase,
  Clock,
  Bookmark,
  Sparkles,
  BadgeCheck,
  ArrowUpRight,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { formatSalary, formatDateShort } from '../../utils/aiMatcher';
import { Badge, CompanyAvatar } from './Badge';

export function JobCard({ job, compact = false }) {
  const {
    companies,
    savedJobIds,
    toggleSaveJob,
    navigate,
    getMatchForJob,
    applications,
    currentUser,
  } = usePortal();

  const company = companies.find((c) => c.id === job.companyId);
  const isSaved = savedJobIds.includes(job.id);
  const match = currentUser?.role === 'seeker' ? getMatchForJob(job) : null;
  const hasApplied =
    currentUser?.role === 'seeker' &&
    applications.some((a) => a.jobId === job.id && a.applicantId === currentUser.id);

  return (
    <div
      onClick={() => navigate('job-detail', { jobId: job.id })}
      className="panel-card-interactive group cursor-pointer p-5 sm:p-6 flex flex-col justify-between gap-4"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5 min-w-0">
            <CompanyAvatar company={company} size={compact ? 'sm' : 'md'} />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs text-[#3B4F6B] mb-1">
                <span className="font-semibold text-[#152B4D] truncate">{company?.name}</span>
                {company?.verified && (
                  <BadgeCheck className="h-3.5 w-3.5 text-[#0D9488] shrink-0" title="Verified Employer" />
                )}
                {job.featured && (
                  <span className="ml-1 rounded-full bg-[#F6E8CC] border border-[#DFB974] px-2 py-0.5 text-[10px] font-semibold text-[#6B4205]">
                    Featured
                  </span>
                )}
              </div>
              <h3 className="font-display text-base sm:text-lg font-bold text-[#0F1E36] group-hover:text-[#0D9488] transition-colors line-clamp-1">
                {job.title}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {match && (
              <Badge variant={match.tierColor} icon={Sparkles} className="font-semibold">
                {match.percentage}% Match
              </Badge>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleSaveJob(job.id);
              }}
              className={`rounded-xl p-2 border transition-colors ${
                isSaved
                  ? 'bg-[#D6EFEA] border-[#0D9488] text-[#0E4D47]'
                  : 'bg-[#EBF1F7] border-[#C8D6E5] text-[#3B4F6B] hover:text-[#0F1E36] hover:border-[#0D9488]/60'
              }`}
              title={isSaved ? 'Remove from saved jobs' : 'Save job'}
              aria-label={isSaved ? 'Remove from saved jobs' : 'Save job'}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-[#0D9488]' : ''}`} />
            </button>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#3B4F6B]">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#1D4ED8]" />
            {job.location}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Briefcase className="h-3.5 w-3.5 text-[#0D9488]" />
            {job.type} · {job.workMode}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[#D97706]" />
            {job.experienceLevel}
          </span>
        </div>

        {!compact && (
          <p className="mt-3 text-sm text-[#3B4F6B] line-clamp-2 leading-relaxed">
            {job.description}
          </p>
        )}

        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {job.requiredSkills.slice(0, 4).map((skill) => {
            const matched = match?.matchedSkills.includes(skill);
            return (
              <span
                key={skill}
                className={`rounded-lg px-2.5 py-0.5 text-[11px] font-medium border ${
                  matched
                    ? 'bg-[#D6EFEA] border-[#82CCC4] text-[#0E4D47]'
                    : 'bg-[#EBF1F7] border-[#C8D6E5] text-[#283B54]'
                }`}
              >
                {skill}
              </span>
            );
          })}
          {job.requiredSkills.length > 4 && (
            <span className="rounded-lg bg-[#F5EFE6] border border-[#D8CBB8] px-2 py-0.5 text-[11px] text-[#6B4205]">
              +{job.requiredSkills.length - 4} more
            </span>
          )}
        </div>
      </div>

      <div className="pt-3 border-t border-[#D6E1ED] flex items-center justify-between gap-3">
        <div>
          <span className="font-mono text-sm font-bold text-[#0F1E36]">
            {formatSalary(job.salaryMin, job.salaryMax, job.currency)}
          </span>
          <span className="ml-2 text-xs text-[#60748E]">
            Apply by {formatDateShort(job.deadline)}
          </span>
        </div>

        {hasApplied ? (
          <Badge variant="emerald">Applied</Badge>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0D9488] group-hover:text-[#0F1E36] transition-colors">
            View Role <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        )}
      </div>
    </div>
  );
}
