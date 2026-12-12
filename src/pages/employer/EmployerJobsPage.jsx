import React, { useState } from 'react';
import {
  PlusCircle,
  Edit3,
  Users,
  Lock,
  Unlock,
  Calendar,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { StatusBadge } from '../../components/ui/Badge';
import { formatSalary, formatDateShort } from '../../utils/aiMatcher';

export function EmployerJobsPage() {
  const { currentUser, companies, jobs, updateJob, navigate } = usePortal();
  const [editingJob, setEditingJob] = useState(null);

  const myCompany = companies.find((c) => c.id === currentUser?.companyId) || companies[0];
  const myJobs = jobs.filter((j) => j.companyId === myCompany?.id);

  const handleEditSave = (e) => {
    e.preventDefault();
    if (!editingJob) return;
    updateJob(editingJob.id, {
      title: editingJob.title,
      salaryMin: Number(editingJob.salaryMin),
      salaryMax: Number(editingJob.salaryMax),
      deadline: editingJob.deadline,
      location: editingJob.location,
    });
    setEditingJob(null);
  };

  return (
    <PortalShell
      role="employer"
      title="Manage Job Postings"
      subtitle={`Active, pending review, and closed roles for ${myCompany?.name}.`}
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
      <div className="space-y-4">
        {myJobs.map((job) => (
          <div
            key={job.id}
            className="panel-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-base sm:text-lg font-bold text-[#0F1E36]">
                  {job.title}
                </h3>
                <StatusBadge status={job.status} />
              </div>
              <p className="text-xs text-[#3B4F6B]">
                {job.category} · {job.type} ({job.workMode}) · {job.location}
              </p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#3B4F6B] pt-1">
                <span className="font-mono font-semibold text-[#1D4ED8]">
                  {formatSalary(job.salaryMin, job.salaryMax, job.currency)}
                </span>
                <span className="inline-flex items-center gap-1 text-[#3B4F6B]">
                  <Calendar className="h-3.5 w-3.5" /> Deadline {formatDateShort(job.deadline)}
                </span>
                <span className="inline-flex items-center gap-1 text-[#1D4ED8] font-semibold">
                  <Users className="h-3.5 w-3.5" /> {job.applicantsCount} applicants
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => navigate('employer-applicants')}
                className="btn-secondary py-2 px-3 text-xs"
              >
                <Users className="h-3.5 w-3.5" /> Applicants
              </button>
              <button
                type="button"
                onClick={() => setEditingJob({ ...job })}
                className="btn-secondary py-2 px-3 text-xs"
              >
                <Edit3 className="h-3.5 w-3.5" /> Edit
              </button>
              {job.status === 'Active' ? (
                <button
                  type="button"
                  onClick={() => updateJob(job.id, { status: 'Closed' })}
                  className="btn-secondary py-2 px-3 text-xs text-[#6B4205]"
                >
                  <Lock className="h-3.5 w-3.5" /> Close
                </button>
              ) : job.status === 'Closed' ? (
                <button
                  type="button"
                  onClick={() => updateJob(job.id, { status: 'Active' })}
                  className="btn-secondary py-2 px-3 text-xs text-[#125236]"
                >
                  <Unlock className="h-3.5 w-3.5" /> Reopen
                </button>
              ) : null}
            </div>
          </div>
        ))}
      </div>

      {editingJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#E4ECF4]/45 backdrop-blur-sm p-4">
          <form
            onSubmit={handleEditSave}
            className="panel-card w-full max-w-lg p-6 space-y-4 animate-fade-in"
          >
            <h3 className="font-display text-lg font-bold text-[#0F1E36]">Edit Job Posting</h3>
            <div className="space-y-3">
              <input
                value={editingJob.title}
                onChange={(e) => setEditingJob({ ...editingJob, title: e.target.value })}
                className="input-field"
                placeholder="Job Title"
                required
              />
              <input
                value={editingJob.location}
                onChange={(e) => setEditingJob({ ...editingJob, location: e.target.value })}
                className="input-field"
                placeholder="Location"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  value={editingJob.salaryMin}
                  onChange={(e) => setEditingJob({ ...editingJob, salaryMin: e.target.value })}
                  className="input-field"
                  placeholder="Min Salary"
                />
                <input
                  type="number"
                  value={editingJob.salaryMax}
                  onChange={(e) => setEditingJob({ ...editingJob, salaryMax: e.target.value })}
                  className="input-field"
                  placeholder="Max Salary"
                />
              </div>
              <input
                type="date"
                value={editingJob.deadline}
                onChange={(e) => setEditingJob({ ...editingJob, deadline: e.target.value })}
                className="input-field"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingJob(null)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </PortalShell>
  );
}
