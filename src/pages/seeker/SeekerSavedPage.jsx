import React from 'react';
import { Bookmark } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { JobCard } from '../../components/ui/JobCard';

export function SeekerSavedPage() {
  const { jobs, savedJobIds, navigate } = usePortal();
  const savedJobs = jobs.filter((j) => savedJobIds.includes(j.id));

  return (
    <PortalShell
      role="seeker"
      title="Saved Jobs"
      subtitle="Review roles you bookmarked and apply before their closing dates."
    >
      {savedJobs.length === 0 ? (
        <div className="panel-card p-10 text-center space-y-3">
          <Bookmark className="h-10 w-10 text-slate-400 mx-auto" />
          <h3 className="font-display text-lg font-bold text-[#0F1E36]">No saved jobs yet</h3>
          <p className="text-sm text-[#3B4F6B]">
            Click the bookmark icon on any job listing to save it here.
          </p>
          <button type="button" onClick={() => navigate('jobs')} className="btn-primary mx-auto">
            Browse Jobs
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {savedJobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      )}
    </PortalShell>
  );
}
