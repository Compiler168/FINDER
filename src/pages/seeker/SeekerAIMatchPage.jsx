import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Plus,
  X,
  ArrowUpRight,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { Badge, CompanyAvatar } from '../../components/ui/Badge';
import { formatSalary } from '../../utils/aiMatcher';

export function SeekerAIMatchPage() {
  const { currentUser, jobs, companies, getMatchForJob, updateSeekerProfile, navigate } =
    usePortal();
  const [newSkill, setNewSkill] = useState('');

  const skills = currentUser?.skills || [];
  const activeJobs = jobs.filter((j) => j.status === 'Active');
  const ranked = activeJobs
    .map((job) => ({
      job,
      company: companies.find((c) => c.id === job.companyId),
      match: getMatchForJob(job),
    }))
    .sort((a, b) => b.match.percentage - a.match.percentage);

  const handleAddSkill = (e) => {
    e.preventDefault();
    const trimmed = newSkill.trim();
    if (!trimmed || !currentUser) return;
    if (!skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      updateSeekerProfile({ skills: [...skills, trimmed] });
    }
    setNewSkill('');
  };

  const handleRemoveSkill = (skillToRemove) => {
    if (!currentUser) return;
    updateSeekerProfile({ skills: skills.filter((s) => s !== skillToRemove) });
  };

  return (
    <PortalShell
      role="seeker"
      title="Skill Match & Gap Insights"
      subtitle="See how your current skills align with open roles and which skills to strengthen."
    >
      <div className="panel-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-[#0F1E36] flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#0D9488]" /> Your Skills ({skills.length})
            </h2>
            <p className="text-xs text-[#3B4F6B] mt-0.5">
              Update your skills below to recalculate job compatibility instantly.
            </p>
          </div>
          <form onSubmit={handleAddSkill} className="flex items-center gap-2">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              placeholder="Add skill (e.g. Python, Docker)"
              className="input-field py-2 text-xs w-52"
            />
            <button type="submit" className="btn-primary py-2 px-3 text-xs shrink-0">
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </form>
        </div>

        <div className="flex flex-wrap gap-2">
          {skills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-medium text-[#1D4ED8]"
            >
              {skill}
              <button
                type="button"
                onClick={() => handleRemoveSkill(skill)}
                className="text-[#1D4ED8] hover:text-[#881B1B]"
                aria-label={`Remove ${skill}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {ranked.map(({ job, company, match }) => (
          <div key={job.id} className="panel-card p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <CompanyAvatar company={company} size="md" />
                <div>
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#0F1E36]">
                    {job.title}
                  </h3>
                  <p className="text-xs text-[#3B4F6B] mt-0.5">
                    {company?.name} · {job.location} ·{' '}
                    <span className="font-mono text-[#283B54]">
                      {formatSalary(job.salaryMin, job.salaryMax, job.currency)}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right">
                  <p className="font-mono text-xl font-bold text-[#0F1E36]">{match.percentage}%</p>
                  <Badge variant={match.tierColor}>{match.tier}</Badge>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('job-detail', { jobId: job.id })}
                  className="btn-secondary py-2 px-3 text-xs"
                >
                  View Role <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="h-1.5 w-full rounded-full bg-[#E4ECF4] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0284C7] to-[#A0ED74] transition-all duration-300"
                style={{ width: `${match.percentage}%` }}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-200 p-3">
                <p className="text-xs font-semibold text-[#125236] flex items-center gap-1.5 mb-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#125236]" /> Matched Skills (
                  {match.matchedSkills.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {match.matchedSkills.length ? (
                    match.matchedSkills.map((s) => (
                      <span
                        key={s}
                        className="rounded-lg bg-[#F6F9FC] border border-emerald-200 px-2 py-0.5 text-[11px] text-[#125236]"
                      >
                        {s}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-[#3B4F6B]">None yet</span>
                  )}
                </div>
              </div>

              <div className="rounded-xl bg-[#D97706]/10 border border-amber-200 p-3">
                <p className="text-xs font-semibold text-[#F5EFE6] flex items-center gap-1.5 mb-2">
                  <AlertCircle className="h-3.5 w-3.5 text-[#92400E]" /> Missing Skills (
                  {match.missingSkills.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {match.missingSkills.length ? (
                    match.missingSkills.map((s) => (
                      <span
                        key={s}
                        className="rounded-lg bg-[#F6F9FC] border border-amber-200 px-2 py-0.5 text-[11px] text-[#F5EFE6]"
                      >
                        {s}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-[#125236]">
                      All core skills matched!
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </PortalShell>
  );
}
