import React from 'react';
import {
  Users,
  Briefcase,
  Building2,
  Flag,
  FileCheck2,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { AdminShell } from '../../components/layout/AdminShell';
import { StatusBadge } from '../../components/ui/Badge';

export function AdminDashboardPage() {
  const { users, companies, jobs, applications, reports, categories, navigate } = usePortal();

  const pendingJobs = jobs.filter((j) => j.status === 'Pending Approval');
  const openReports = reports.filter((r) => r.status === 'Open');

  const categoryCounts = categories.slice(0, 6).map((c) => ({
    name: c.name.split('&')[0].trim(),
    count: jobs.filter((j) => j.category === c.name).length,
  }));
  const maxCat = Math.max(1, ...categoryCounts.map((c) => c.count));

  const weeklyActivity = [
    { day: 'Mon', apps: 14 },
    { day: 'Tue', apps: 22 },
    { day: 'Wed', apps: 19 },
    { day: 'Thu', apps: 28 },
    { day: 'Fri', apps: 34 },
    { day: 'Sat', apps: 18 },
    { day: 'Sun', apps: 25 },
  ];
  const maxWeek = Math.max(...weeklyActivity.map((w) => w.apps));

  return (
    <AdminShell
      title="Platform Overview"
      subtitle="Centralized oversight across users, companies, job approvals, and safety reports."
      actions={
        <button
          type="button"
          onClick={() => navigate('admin-jobs')}
          className="btn-cta text-xs"
        >
          <FileCheck2 className="h-4 w-4" /> Review Pending Jobs ({pendingJobs.length})
        </button>
      }
    >
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="admin-card p-5 space-y-1.5">
          <div className="flex items-center justify-between text-[#3B4F6B]">
            <span className="text-xs font-medium">Registered Users</span>
            <Users className="h-4 w-4 text-[#1D4ED8]" />
          </div>
          <p className="font-mono text-2xl font-bold text-[#0F1E36]">{users.length}</p>
          <p className="text-[11px] text-[#3B4F6B]">
            {users.filter((u) => u.status === 'Suspended').length} suspended
          </p>
        </div>

        <div className="admin-card p-5 space-y-1.5">
          <div className="flex items-center justify-between text-[#3B4F6B]">
            <span className="text-xs font-medium">Companies</span>
            <Building2 className="h-4 w-4 text-[#0D9488]" />
          </div>
          <p className="font-mono text-2xl font-bold text-[#0F1E36]">{companies.length}</p>
          <p className="text-[11px] text-[#3B4F6B]">
            {companies.filter((c) => c.verified).length} verified employers
          </p>
        </div>

        <div className="admin-card p-5 space-y-1.5">
          <div className="flex items-center justify-between text-[#3B4F6B]">
            <span className="text-xs font-medium">Active Job Posts</span>
            <Briefcase className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="font-mono text-2xl font-bold text-[#0F1E36]">
            {jobs.filter((j) => j.status === 'Active').length}
          </p>
          <p className="text-[11px] text-[#6B4205] font-medium">
            {pendingJobs.length} awaiting approval
          </p>
        </div>

        <div className="admin-card p-5 space-y-1.5">
          <div className="flex items-center justify-between text-[#3B4F6B]">
            <span className="text-xs font-medium">Open Reports</span>
            <Flag className="h-4 w-4 text-[#881B1B]" />
          </div>
          <p className="font-mono text-2xl font-bold text-[#881B1B]">{openReports.length}</p>
          <p className="text-[11px] text-[#3B4F6B]">{applications.length} total applications</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 admin-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#0F1E36] flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#1D4ED8]" /> Weekly Application Volume
            </h2>
            <span className="text-xs text-[#3B4F6B]">Last 7 days</span>
          </div>

          <div className="h-44 flex items-end justify-between gap-2 pt-4">
            {weeklyActivity.map((d) => {
              const heightPct = Math.round((d.apps / maxWeek) * 100);
              return (
                <div key={d.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="font-mono text-[10px] text-[#3B4F6B]">{d.apps}</span>
                  <div
                    className="w-full max-w-[36px] rounded-t-lg bg-gradient-to-t from-[#1D4ED8] to-[#0D9488] transition-all"
                    style={{ height: `${Math.max(16, heightPct)}%` }}
                  />
                  <span className="text-[11px] text-[#3B4F6B] font-medium">{d.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 admin-card p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#0F1E36]">
            Jobs by Category
          </h2>
          <div className="space-y-3">
            {categoryCounts.map((c, idx) => {
              const barColors = ['bg-[#0F1E36]', 'bg-[#0D9488]', 'bg-[#D97706]', 'bg-[#0284C7]'];
              return (
                <div key={c.name} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#3B4F6B] font-medium">{c.name}</span>
                    <span className="font-mono font-semibold text-[#0F1E36]">{c.count}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#E4ECF4] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${barColors[idx % barColors.length]}`}
                      style={{ width: `${Math.max(8, (c.count / maxCat) * 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="admin-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-[#0F1E36]">
              Pending Job Approvals
            </h3>
            <button
              type="button"
              onClick={() => navigate('admin-jobs')}
              className="text-xs font-semibold text-[#1D4ED8] hover:text-[#1D4ED8] inline-flex items-center gap-1"
            >
              Moderate <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          {pendingJobs.length === 0 ? (
            <p className="text-xs text-[#3B4F6B] py-4">No jobs awaiting moderation.</p>
          ) : (
            pendingJobs.map((j) => (
              <div
                key={j.id}
                className="rounded-xl bg-[#EBF1F7] border border-[#C8D6E5] p-3 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#0F1E36] truncate">{j.title}</p>
                  <p className="text-[11px] text-[#3B4F6B]">{j.category}</p>
                </div>
                <StatusBadge status={j.status} />
              </div>
            ))
          )}
        </div>

        <div className="admin-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-[#0F1E36]">
              Recent Safety Reports
            </h3>
            <button
              type="button"
              onClick={() => navigate('admin-reports')}
              className="text-xs font-semibold text-[#1D4ED8] hover:text-[#1D4ED8] inline-flex items-center gap-1"
            >
              Handle Reports <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          {reports.slice(0, 3).map((r) => (
            <div
              key={r.id}
              className="rounded-xl bg-[#EBF1F7] border border-[#C8D6E5] p-3 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#0F1E36] truncate">{r.targetTitle}</p>
                <p className="text-[11px] text-[#3B4F6B] truncate">{r.reason}</p>
              </div>
              <StatusBadge status={r.status} />
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
