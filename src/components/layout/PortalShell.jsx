import React from 'react';
import {
  LayoutDashboard,
  UserCircle2,
  ClipboardList,
  Bookmark,
  Sparkles,
  FileText,
  Briefcase,
  PlusCircle,
  Users,
  Building2,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';

export function PortalShell({ role, title, subtitle, actions, children }) {
  const { activePage, navigate, savedJobIds, applications, currentUser } = usePortal();

  const myAppsCount = currentUser
    ? applications.filter((a) => a.applicantId === currentUser.id).length
    : 0;

  const menus = {
    seeker: [
      { id: 'seeker-dashboard', label: 'Overview', icon: LayoutDashboard },
      { id: 'seeker-ai', label: 'Skill Matches', icon: Sparkles },
      { id: 'seeker-applications', label: 'My Applications', icon: ClipboardList, badge: myAppsCount },
      { id: 'seeker-saved', label: 'Saved Jobs', icon: Bookmark, badge: savedJobIds.length },
      { id: 'seeker-profile', label: 'Profile & Resume', icon: UserCircle2 },
      { id: 'seeker-cv', label: 'CV Builder (PDF)', icon: FileText },
    ],
    employer: [
      { id: 'employer-dashboard', label: 'Overview', icon: LayoutDashboard },
      { id: 'employer-jobs', label: 'Manage Jobs', icon: Briefcase },
      { id: 'employer-post', label: 'Post a Job', icon: PlusCircle },
      { id: 'employer-applicants', label: 'Applicants', icon: Users },
      { id: 'employer-company', label: 'Company Profile', icon: Building2 },
    ],
  };

  const items = menus[role] || [];
  const roleBadgeLabel = role === 'employer' ? 'Employer Account' : 'Job Seeker Account';

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Mobile / Tablet horizontal nav pills */}
      <div className="lg:hidden mb-5 overflow-x-auto pb-2">
        <div className="flex items-center gap-2 min-w-max">
          {items.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold border transition-colors ${
                  active
                    ? 'bg-gradient-to-r from-[#0F1E36] to-[#1D4ED8] text-[#F8FAFC] border-[#0F1E36]'
                    : 'bg-[#F6F9FC] text-[#0F1E36] border-[#C8D6E5] hover:bg-[#F5EFE6]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
                {item.badge > 0 && (
                  <span className="rounded-full bg-[#0F1E36]/15 px-1.5 py-0.5 text-[10px]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-24">
          <div className="panel-card p-4 space-y-4">
            <div className="px-2 pt-1 pb-3 border-b border-[#D6E1ED]">
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold mb-2 ${
                  role === 'employer'
                    ? 'bg-[#D6EFEA] border-[#82CCC4] text-[#0E4D47]'
                    : 'bg-[#F5EFE6] border-[#D8CBB8] text-[#6B4205]'
                }`}
              >
                {roleBadgeLabel}
              </span>
              <p className="font-display text-sm font-bold text-[#0F1E36] truncate">
                {currentUser?.name}
              </p>
              <p className="text-xs text-[#3B4F6B] truncate">{currentUser?.email}</p>
            </div>

            <nav className="space-y-1">
              {items.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`w-full flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                      active
                        ? 'bg-gradient-to-r from-[#0F1E36] to-[#1D4ED8] text-[#F8FAFC] shadow-sm'
                        : 'text-[#3B4F6B] hover:text-[#0F1E36] hover:bg-[#E4ECF4]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${active ? 'text-[#99F6E4]' : 'text-[#0D9488]'}`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge > 0 && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-mono font-semibold ${
                          active ? 'bg-white/20 text-[#F8FAFC]' : 'bg-[#F5EFE6] text-[#6B4205]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="lg:col-span-9 min-w-0 space-y-6 animate-fade-in">
          {(title || actions) && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F1E36]">
                  {title}
                </h1>
                {subtitle && <p className="mt-1 text-sm text-[#3B4F6B]">{subtitle}</p>}
              </div>
              {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
