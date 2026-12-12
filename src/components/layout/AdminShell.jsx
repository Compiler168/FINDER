import React, { useState } from 'react';
import {
  LayoutDashboard,
  FileCheck2,
  Users,
  Tags,
  ClipboardList,
  Flag,
  ShieldCheck,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';

/**
 * Isolated Administrator Shell:
 * Midnight Ocean Navy Executive Sidebar (#0F1E36 -> #152B4D) + Seafoam-Slate Workspace (#E4EEF3)
 */
export function AdminShell({ title, subtitle, actions, children }) {
  const { activePage, navigate, jobs, reports, currentUser, logout } = usePortal();
  const [mobileMenu, setMobileMenu] = useState(false);

  const pendingJobsCount = jobs.filter((j) => j.status === 'Pending Approval').length;
  const openReportsCount = reports.filter((r) => r.status === 'Open').length;

  const adminNav = [
    { id: 'admin-dashboard', label: 'Platform Overview', icon: LayoutDashboard },
    { id: 'admin-jobs', label: 'Job Moderation', icon: FileCheck2, badge: pendingJobsCount },
    { id: 'admin-users', label: 'Users & Companies', icon: Users },
    { id: 'admin-categories', label: 'Categories', icon: Tags },
    { id: 'admin-applications', label: 'Applications Log', icon: ClipboardList },
    { id: 'admin-reports', label: 'Reports & Safety', icon: Flag, badge: openReportsCount },
  ];

  const handleNav = (id) => {
    navigate(id);
    setMobileMenu(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E2ECEF] via-[#E8EFF6] to-[#F3EEE5] text-[#0F1E36] flex flex-col lg:flex-row">
      {/* Midnight Navy Executive Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-gradient-to-b from-[#0F1E36] via-[#132645] to-[#0E2634] text-[#CBD5E1] border-r border-[#243E66]">
        <div className="flex h-16 items-center gap-2.5 px-5 border-b border-[#243E66] bg-[#0B1629]">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#0D9488] to-[#0284C7] text-[#F8FAFC] shadow-sm">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div>
            <p className="font-display text-sm font-bold text-[#F8FAFC] leading-tight">
              Finder Admin
            </p>
            <p className="text-[11px] text-[#99F6E4] font-medium">Management Console</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1">
          {adminNav.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-gradient-to-r from-[#0D9488] to-[#0284C7] text-[#F8FAFC] shadow-sm'
                    : 'text-[#CBD5E1] hover:bg-[#19335A] hover:text-[#F8FAFC]'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#F8FAFC]' : 'text-[#5EEAD4]'}`} />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-mono font-semibold ${
                      active ? 'bg-white/20 text-[#F8FAFC]' : 'bg-[#F59E0B]/20 text-[#FCD34D]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#243E66] bg-[#0B1629] space-y-3">
          <div className="px-1">
            <p className="text-xs font-semibold text-[#F8FAFC] truncate">{currentUser?.name}</p>
            <p className="text-[11px] text-[#99F6E4]/80 truncate">{currentUser?.email}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#182E52] hover:bg-[#E05A47]/25 border border-[#2C4875] px-3 py-2 text-xs font-semibold text-[#EDE3D2] hover:text-[#FECACA] transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out to Website
          </button>
        </div>
      </aside>

      {/* Mobile Admin Header */}
      <header className="lg:hidden sticky top-0 z-40 bg-[#0F1E36] text-[#F8FAFC] px-4 h-14 flex items-center justify-between border-b border-[#243E66]">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#5EEAD4]" />
          <span className="font-display text-sm font-bold">Finder Admin Console</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={logout}
            className="rounded-lg bg-[#182E52] border border-[#2C4875] px-2.5 py-1.5 text-xs font-medium text-[#F8FAFC]"
          >
            Sign Out
          </button>
          <button
            type="button"
            onClick={() => setMobileMenu((v) => !v)}
            className="p-1.5 rounded-lg bg-[#182E52] border border-[#2C4875] text-[#F8FAFC]"
            aria-label="Toggle admin menu"
          >
            {mobileMenu ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {mobileMenu && (
        <div className="lg:hidden bg-[#0F1E36] border-b border-[#243E66] px-4 py-3 space-y-1">
          {adminNav.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold ${
                  activePage === item.id
                    ? 'bg-gradient-to-r from-[#0D9488] to-[#0284C7] text-[#F8FAFC]'
                    : 'text-[#CBD5E1] hover:bg-[#19335A]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Icon className="h-4 w-4" /> {item.label}
                </span>
                {item.badge > 0 && (
                  <span className="rounded-full bg-[#F59E0B]/20 text-[#FCD34D] px-2 py-0.5 text-[10px]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Main Admin Workspace */}
      <div className="flex-1 lg:pl-64 min-w-0">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 animate-fade-in">
          {(title || actions) && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-[#C2D1E0]">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#0F1E36]">{title}</h1>
                {subtitle && <p className="mt-1 text-sm text-[#3B4F6B]">{subtitle}</p>}
              </div>
              {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
            </div>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
