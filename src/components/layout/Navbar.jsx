import React, { useState, useRef, useEffect } from 'react';
import {
  Compass,
  Bell,
  Search,
  Building2,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  CheckCheck,
  Briefcase,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';

export function Navbar() {
  const {
    activePage,
    navigate,
    currentUser,
    logout,
    roleNotifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = usePortal();

  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const navItems = [
    { id: 'home', label: 'Home', icon: Compass },
    { id: 'jobs', label: 'Find Jobs', icon: Search },
    { id: 'companies', label: 'Companies', icon: Building2 },
    { id: 'seeker-cv', label: 'CV Builder', icon: FileText },
    { id: 'for-employers', label: 'For Employers', icon: Briefcase },
  ];

  const dashboardTarget =
    currentUser?.role === 'employer' ? 'employer-dashboard' : 'seeker-dashboard';

  const handleNav = (id) => {
    if (id === 'for-employers') {
      if (currentUser?.role === 'employer') {
        navigate('employer-dashboard');
      } else {
        navigate('home');
        setTimeout(() => {
          document.getElementById('employers-section')?.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      }
      setMobileOpen(false);
      return;
    }
    navigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#22395E] bg-[#0F1E36]/95 backdrop-blur-lg shadow-[0_6px_24px_-6px_rgba(8,18,36,0.38)]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-left group shrink-0"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0D9488] to-[#0284C7] text-[#F8FAFC] shadow-sm transition-transform duration-200 group-hover:scale-105">
            <Compass className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="font-display text-lg font-extrabold text-[#F8FAFC] tracking-tight">
              Finder
            </span>
            <p className="hidden sm:block text-[11px] font-medium text-[#99F6E4]">
              Careers &amp; Hiring
            </p>
          </div>
        </button>

        {/* Clean User Navigation */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`rounded-xl px-3.5 py-2 text-sm font-medium transition-colors duration-150 ${
                  isActive
                    ? 'bg-[#1D355B] text-[#F8FAFC] shadow-sm border border-[#345488]'
                    : 'text-[#CBD5E1] hover:text-[#F8FAFC] hover:bg-[#172B4B] border border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {currentUser && currentUser.role !== 'admin' && (
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-[#182E52] border border-[#2C4875] text-[#EDE3D2] hover:text-[#F8FAFC] hover:border-[#0D9488] transition-colors"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#E05A47] px-1 text-[10px] font-bold text-[#F8FAFC]">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-[#F6F9FC] border border-[#C8D6E5] shadow-xl overflow-hidden z-50 animate-fade-in">
                  <div className="flex items-center justify-between border-b border-[#D6E1ED] px-4 py-3 bg-[#E8EFF6]">
                    <div>
                      <h4 className="font-display text-sm font-bold text-[#0F1E36]">
                        Notifications
                      </h4>
                      <p className="text-xs text-[#3B4F6B]">{unreadCount} unread updates</p>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D9488] hover:text-[#0F1E36]"
                      >
                        <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-[#DFE7F0]">
                    {roleNotifications.length === 0 ? (
                      <div className="p-6 text-center text-sm text-[#3B4F6B]">
                        You are all caught up!
                      </div>
                    ) : (
                      roleNotifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => markNotificationRead(n.id)}
                          className={`w-full text-left px-4 py-3 transition-colors hover:bg-[#EBF1F7] flex items-start gap-3 ${
                            !n.read ? 'bg-[#D6EFEA]/45' : ''
                          }`}
                        >
                          <span
                            className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${
                              !n.read ? 'bg-[#0D9488]' : 'bg-[#C8D6E5]'
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-semibold text-[#0F1E36] truncate">
                                {n.title}
                              </p>
                              <span className="text-[10px] text-[#60748E] shrink-0">{n.time}</span>
                            </div>
                            <p className="mt-0.5 text-xs text-[#3B4F6B] leading-relaxed">
                              {n.message}
                            </p>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {currentUser && currentUser.role !== 'admin' ? (
            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleNav(dashboardTarget)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#182E52] hover:bg-[#1F3A66] border border-[#2C4875] px-3 py-1.5 text-sm font-semibold text-[#F8FAFC] transition-colors"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-[#0D9488] to-[#0284C7] text-[11px] font-bold text-[#F8FAFC]">
                  {currentUser.avatarInitials}
                </span>
                <span className="hidden md:inline max-w-[130px] truncate">{currentUser.name}</span>
                <LayoutDashboard className="h-3.5 w-3.5 text-[#99F6E4]" />
              </button>
              <button
                type="button"
                onClick={logout}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#182E52] border border-[#2C4875] text-[#CBD5E1] hover:text-[#FCA5A5] hover:border-[#F87171]/50 transition-colors"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleNav('auth')}
                className="inline-flex items-center justify-center rounded-xl px-3.5 py-2 text-sm font-semibold text-[#CBD5E1] hover:text-[#F8FAFC] hover:bg-[#172B4B] transition-colors"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => navigate('auth', { authMode: 'register' })}
                className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#0D9488] to-[#0284C7] hover:from-[#0F766E] hover:to-[#0369A1] px-4 py-2 text-sm font-semibold text-[#F8FAFC] shadow-sm transition-all duration-200"
              >
                Get Started
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-xl bg-[#182E52] border border-[#2C4875] text-[#F8FAFC]"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#22395E] bg-[#132542] px-4 py-4 space-y-3 animate-fade-in">
          <div className="grid grid-cols-1 gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium border ${
                    activePage === item.id
                      ? 'bg-[#1D355B] border-[#345488] text-[#F8FAFC] shadow-sm'
                      : 'bg-transparent border-transparent text-[#CBD5E1] hover:bg-[#182E52]'
                  }`}
                >
                  <Icon className="h-4 w-4 text-[#99F6E4]" />
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#22395E]">
            {currentUser && currentUser.role !== 'admin' ? (
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleNav(dashboardTarget)}
                  className="btn-cta flex-1 text-xs py-2.5"
                >
                  My Workspace
                </button>
                <button type="button" onClick={logout} className="btn-secondary text-xs py-2.5">
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleNav('auth')}
                  className="btn-secondary text-sm py-2.5"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => navigate('auth', { authMode: 'register' })}
                  className="btn-cta text-sm py-2.5"
                >
                  Get Started
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
