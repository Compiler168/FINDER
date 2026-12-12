import React from 'react';
import { usePortal } from '../../context/PortalContext';
import { AdminShell } from '../../components/layout/AdminShell';
import { StatusBadge } from '../../components/ui/Badge';
import { formatDateShort } from '../../utils/aiMatcher';

export function AdminApplicationsPage() {
  const { applications, jobs, companies, users } = usePortal();

  return (
    <AdminShell
      title="Applications Monitor"
      subtitle="Platform-wide overview of candidate applications and current hiring stages."
    >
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
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D6E1ED] text-xs">
              {applications.map((app) => {
                const candidate = users.find((u) => u.id === app.applicantId);
                const job = jobs.find((j) => j.id === app.jobId);
                const company = companies.find((c) => c.id === job?.companyId);
                return (
                  <tr key={app.id} className="hover:bg-[#EBF1F7]">
                    <td className="px-5 py-3.5 font-semibold text-[#0F1E36]">
                      {candidate?.name || 'Candidate'}
                    </td>
                    <td className="px-5 py-3.5 text-[#3B4F6B]">{job?.title || 'Job'}</td>
                    <td className="px-5 py-3.5 text-[#3B4F6B]">{company?.name || 'Company'}</td>
                    <td className="px-5 py-3.5 text-[#3B4F6B] font-mono">
                      {formatDateShort(app.appliedAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={app.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
