import React, { createContext, useContext, useState, useMemo, useCallback, useEffect } from 'react';
import {
  INITIAL_CATEGORIES,
  INITIAL_COMPANIES,
  INITIAL_USERS,
  INITIAL_JOBS,
  INITIAL_APPLICATIONS,
  INITIAL_SAVED_JOB_IDS,
  INITIAL_NOTIFICATIONS,
  INITIAL_REPORTS,
} from '../data/mockData';
import { computeJobMatch } from '../utils/aiMatcher';

const PortalContext = createContext(null);

function isAdminEntryRoute() {
  if (typeof window === 'undefined') return false;
  return (
    window.location.hash === '#admin' ||
    window.location.pathname.replace(/\/+$/, '') === '/admin'
  );
}

export function PortalProvider({ children }) {
  // Navigation & UI State
  const [activePage, setActivePage] = useState(() => (isAdminEntryRoute() ? 'auth' : 'home'));
  const [authMode, setAuthMode] = useState(() => (isAdminEntryRoute() ? 'admin' : 'login'));
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [selectedCompanyId, setSelectedCompanyId] = useState(null);
  const [searchPrefill, setSearchPrefill] = useState({ query: '', location: '', category: '' });
  const [toasts, setToasts] = useState([]);

  // Core Entities (Frontend-only reactive state)
  const [users, setUsers] = useState(INITIAL_USERS);
  const [companies, setCompanies] = useState(INITIAL_COMPANIES);
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [jobs, setJobs] = useState(INITIAL_JOBS);
  const [applications, setApplications] = useState(INITIAL_APPLICATIONS);
  const [savedJobIds, setSavedJobIds] = useState(INITIAL_SAVED_JOB_IDS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [reports, setReports] = useState(INITIAL_REPORTS);

  // Auth State (null = clean public website visitor by default)
  const [currentUserId, setCurrentUserId] = useState(null);

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) || null,
    [users, currentUserId]
  );

  // Support dedicated direct admin portal entry (/admin or #admin) without public links
  useEffect(() => {
    const syncAdminRoute = () => {
      if (isAdminEntryRoute()) {
        setAuthMode('admin');
        setActivePage('auth');
      }
    };
    window.addEventListener('hashchange', syncAdminRoute);
    return () => window.removeEventListener('hashchange', syncAdminRoute);
  }, []);

  // Toast helper
  const addToast = useCallback((message, type = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Navigation helpers
  const navigate = useCallback((page, options = {}) => {
    if (options.jobId !== undefined) setSelectedJobId(options.jobId);
    if (options.companyId !== undefined) setSelectedCompanyId(options.companyId);
    if (options.searchPrefill) setSearchPrefill(options.searchPrefill);
    if (options.authMode) setAuthMode(options.authMode);
    else if (page === 'auth') setAuthMode('login');
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Demo role switcher + standard Auth actions
  const switchDemoRole = useCallback(
    (role) => {
      if (role === 'guest') {
        setCurrentUserId(null);
        setActivePage('home');
        addToast('Viewing as public visitor', 'info');
        return;
      }
      const target = users.find((u) => u.role === role && u.status === 'Active');
      if (target) {
        setCurrentUserId(target.id);
        if (role === 'seeker') setActivePage('seeker-dashboard');
        if (role === 'employer') setActivePage('employer-dashboard');
        if (role === 'admin') setActivePage('admin-dashboard');
        addToast(`Signed in as ${target.name} (${role})`, 'success');
      }
    },
    [users, addToast]
  );

  const loginWithEmail = useCallback(
    (email) => {
      const found = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      if (!found) {
        return { ok: false, error: 'No account found with that email address.' };
      }
      if (found.status === 'Suspended') {
        return { ok: false, error: 'This account has been suspended by an administrator.' };
      }
      setCurrentUserId(found.id);
      if (found.role === 'seeker') setActivePage('seeker-dashboard');
      else if (found.role === 'employer') setActivePage('employer-dashboard');
      else if (found.role === 'admin') setActivePage('admin-dashboard');
      addToast(`Welcome back, ${found.name}!`, 'success');
      return { ok: true };
    },
    [users, addToast]
  );

  const registerAccount = useCallback(
    ({ name, email, role, companyName, headline }) => {
      const exists = users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      if (exists) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      const initials = name
        .split(' ')
        .map((p) => p[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

      const newUserId = `user-${Date.now()}`;
      let newCompanyId = undefined;

      if (role === 'employer') {
        newCompanyId = `comp-${Date.now()}`;
        const cName = companyName?.trim() || `${name}'s Company`;
        const cInitials = cName
          .split(' ')
          .map((w) => w[0])
          .join('')
          .toUpperCase()
          .slice(0, 2);
        setCompanies((prev) => [
          {
            id: newCompanyId,
            name: cName,
            tagline: 'Growing team hiring via Finder',
            industry: 'Technology',
            location: 'Lahore, Pakistan',
            size: '10–50 employees',
            founded: '2026',
            website: 'https://example.com',
            verified: false,
            accent: '#0D9488',
            initials: cInitials || 'CO',
            ownerId: newUserId,
            about: `${cName} joined Finder to discover top talent across engineering, design, and operations.`,
          },
          ...prev,
        ]);
      }

      const newUser = {
        id: newUserId,
        name: name.trim(),
        email: email.trim(),
        role,
        status: 'Active',
        joinedAt: new Date().toISOString().slice(0, 10),
        avatarInitials: initials || 'US',
        headline: headline?.trim() || (role === 'employer' ? 'Hiring Manager' : 'Job Seeker'),
        location: 'Pakistan',
        skills: role === 'seeker' ? ['JavaScript', 'React.js', 'Communication'] : [],
        education: [],
        experience: [],
        projects: [],
        companyId: newCompanyId,
      };

      setUsers((prev) => [newUser, ...prev]);
      setCurrentUserId(newUserId);
      setActivePage(role === 'employer' ? 'employer-dashboard' : 'seeker-dashboard');
      addToast('Account created successfully!', 'success');
      return { ok: true };
    },
    [users, addToast]
  );

  const logout = useCallback(() => {
    setCurrentUserId(null);
    setActivePage('home');
    addToast('Signed out cleanly', 'info');
  }, [addToast]);

  // Notifications helper
  const pushNotification = useCallback((notif) => {
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        time: 'Just now',
        read: false,
        ...notif,
      },
      ...prev,
    ]);
  }, []);

  // Job Seeker Actions
  const toggleSaveJob = useCallback(
    (jobId) => {
      if (!currentUser) {
        addToast('Please sign in as a Job Seeker to save jobs.', 'warning');
        setActivePage('auth');
        return;
      }
      setSavedJobIds((prev) => {
        const exists = prev.includes(jobId);
        addToast(exists ? 'Removed from saved jobs' : 'Saved job to your shortlist', exists ? 'info' : 'success');
        return exists ? prev.filter((id) => id !== jobId) : [jobId, ...prev];
      });
    },
    [currentUser, addToast]
  );

  const applyToJob = useCallback(
    (jobId, coverNote) => {
      if (!currentUser || currentUser.role !== 'seeker') {
        addToast('Sign in with a Job Seeker account to apply.', 'warning');
        setActivePage('auth');
        return false;
      }
      const alreadyApplied = applications.some(
        (a) => a.jobId === jobId && a.applicantId === currentUser.id
      );
      if (alreadyApplied) {
        addToast('You have already applied to this position.', 'info');
        return false;
      }
      const job = jobs.find((j) => j.id === jobId);
      const company = companies.find((c) => c.id === job?.companyId);

      const newApp = {
        id: `app-${Date.now()}`,
        jobId,
        applicantId: currentUser.id,
        status: 'Pending',
        appliedAt: new Date().toISOString().slice(0, 10),
        updatedAt: new Date().toISOString().slice(0, 10),
        coverNote: coverNote?.trim() || 'Submitted via Finder One-Click Apply with attached CV.',
      };

      setApplications((prev) => [newApp, ...prev]);
      setJobs((prev) =>
        prev.map((j) => (j.id === jobId ? { ...j, applicantsCount: j.applicantsCount + 1 } : j))
      );
      if (company?.ownerId) {
        pushNotification({
          role: 'employer',
          userId: company.ownerId,
          type: 'applicant',
          title: `New Applicant for ${job?.title}`,
          message: `${currentUser.name} submitted an application.`,
        });
      }
      addToast(`Application submitted to ${company?.name || 'employer'}!`, 'success');
      return true;
    },
    [currentUser, applications, jobs, companies, pushNotification, addToast]
  );

  const withdrawApplication = useCallback(
    (appId) => {
      setApplications((prev) => prev.filter((a) => a.id !== appId));
      addToast('Application withdrawn', 'info');
    },
    [addToast]
  );

  const updateSeekerProfile = useCallback(
    (updates) => {
      if (!currentUser) return;
      setUsers((prev) =>
        prev.map((u) => (u.id === currentUser.id ? { ...u, ...updates } : u))
      );
      addToast('Profile updated — AI Match scores refreshed!', 'success');
    },
    [currentUser, addToast]
  );

  // Employer Actions
  const createJob = useCallback(
    (jobInput) => {
      if (!currentUser || currentUser.role !== 'employer') return;
      const newJob = {
        id: `job-${Date.now()}`,
        companyId: currentUser.companyId || 'comp-1',
        postedAt: new Date().toISOString().slice(0, 10),
        status: 'Pending Approval',
        featured: false,
        applicantsCount: 0,
        ...jobInput,
      };
      setJobs((prev) => [newJob, ...prev]);
      pushNotification({
        role: 'admin',
        userId: 'user-admin-1',
        type: 'moderation',
        title: 'New Job Awaiting Moderation',
        message: `"${newJob.title}" was submitted for review.`,
      });
      addToast('Job posted and sent to Admin moderation queue!', 'success');
      return newJob;
    },
    [currentUser, pushNotification, addToast]
  );

  const updateJob = useCallback(
    (jobId, updates) => {
      setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, ...updates } : j)));
      addToast('Job posting updated', 'success');
    },
    [addToast]
  );

  const updateApplicationStatus = useCallback(
    (appId, status, interviewNote) => {
      const targetApp = applications.find((a) => a.id === appId);
      if (!targetApp) return;
      const job = jobs.find((j) => j.id === targetApp.jobId);
      const company = companies.find((c) => c.id === job?.companyId);

      setApplications((prev) =>
        prev.map((a) =>
          a.id === appId
            ? {
                ...a,
                status,
                updatedAt: new Date().toISOString().slice(0, 10),
                ...(interviewNote !== undefined ? { interviewNote } : {}),
              }
            : a
        )
      );

      pushNotification({
        role: 'seeker',
        userId: targetApp.applicantId,
        type: status === 'Shortlisted' ? 'shortlist' : 'interview',
        title: `Application ${status} — ${company?.name || 'Employer'}`,
        message: `Your application for "${job?.title}" is now marked as ${status}.`,
      });
      addToast(`Candidate moved to ${status}`, 'success');
    },
    [applications, jobs, companies, pushNotification, addToast]
  );

  const updateCompanyProfile = useCallback(
    (companyId, updates) => {
      setCompanies((prev) => prev.map((c) => (c.id === companyId ? { ...c, ...updates } : c)));
      addToast('Company profile updated', 'success');
    },
    [addToast]
  );

  // Admin Actions
  const adminModerateJob = useCallback(
    (jobId, status) => {
      const job = jobs.find((j) => j.id === jobId);
      const company = companies.find((c) => c.id === job?.companyId);
      setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, status } : j)));
      if (company?.ownerId) {
        pushNotification({
          role: 'employer',
          userId: company.ownerId,
          type: 'moderation',
          title: `Job Post ${status}`,
          message: `Administrator marked "${job?.title}" as ${status}.`,
        });
      }
      addToast(`Job post marked as ${status}`, status === 'Active' ? 'success' : 'warning');
    },
    [jobs, companies, pushNotification, addToast]
  );

  const adminDeleteJob = useCallback(
    (jobId) => {
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
      addToast('Job post permanently removed', 'info');
    },
    [addToast]
  );

  const adminToggleUserStatus = useCallback(
    (userId) => {
      setUsers((prev) =>
        prev.map((u) => {
          if (u.id !== userId) return u;
          const next = u.status === 'Active' ? 'Suspended' : 'Active';
          addToast(`${u.name} is now ${next}`, next === 'Active' ? 'success' : 'warning');
          return { ...u, status: next };
        })
      );
    },
    [addToast]
  );

  const adminToggleVerifyCompany = useCallback(
    (companyId) => {
      setCompanies((prev) =>
        prev.map((c) => (c.id === companyId ? { ...c, verified: !c.verified } : c))
      );
      addToast('Company verification status updated', 'success');
    },
    [addToast]
  );

  const adminAddCategory = useCallback(
    (name, description) => {
      if (!name.trim()) return;
      setCategories((prev) => [
        ...prev,
        {
          id: `cat-${Date.now()}`,
          name: name.trim(),
          description: description.trim() || 'Specialized job category',
          icon: 'Briefcase',
        },
      ]);
      addToast(`Category "${name}" added`, 'success');
    },
    [addToast]
  );

  const adminDeleteCategory = useCallback(
    (catId) => {
      setCategories((prev) => prev.filter((c) => c.id !== catId));
      addToast('Category removed', 'info');
    },
    [addToast]
  );

  const submitReport = useCallback(
    ({ targetType, targetId, targetTitle, reason, severity = 'Medium' }) => {
      const newRep = {
        id: `rep-${Date.now()}`,
        targetType,
        targetId,
        targetTitle,
        reportedBy: currentUser?.name || 'Anonymous Visitor',
        reason,
        severity,
        status: 'Open',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setReports((prev) => [newRep, ...prev]);
      pushNotification({
        role: 'admin',
        userId: 'user-admin-1',
        type: 'report',
        title: `New ${targetType} Report`,
        message: `${targetTitle}: ${reason}`,
      });
      addToast('Report submitted to moderation team', 'success');
    },
    [currentUser, pushNotification, addToast]
  );

  const adminResolveReport = useCallback(
    (reportId, status) => {
      setReports((prev) => prev.map((r) => (r.id === reportId ? { ...r, status } : r)));
      addToast(`Report marked as ${status}`, 'success');
    },
    [addToast]
  );

  // Notifications read state
  const roleNotifications = useMemo(() => {
    if (!currentUser) return [];
    return notifications.filter(
      (n) => n.userId === currentUser.id || n.role === currentUser.role
    );
  }, [notifications, currentUser]);

  const unreadCount = useMemo(
    () => roleNotifications.filter((n) => !n.read).length,
    [roleNotifications]
  );

  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    if (!currentUser) return;
    setNotifications((prev) =>
      prev.map((n) =>
        n.userId === currentUser.id || n.role === currentUser.role ? { ...n, read: true } : n
      )
    );
    addToast('All notifications marked as read', 'info');
  }, [currentUser, addToast]);

  // Derived AI Match helper for active seeker (or default showcase seeker when guest)
  const activeSeekerSkills = useMemo(() => {
    if (currentUser?.role === 'seeker') return currentUser.skills || [];
    const defaultSeeker = users.find((u) => u.id === 'user-seeker-1');
    return defaultSeeker?.skills || [];
  }, [currentUser, users]);

  const activeSeekerSummary = useMemo(() => {
    if (currentUser?.role === 'seeker') return `${currentUser.headline || ''} ${currentUser.bio || ''}`;
    const defaultSeeker = users.find((u) => u.id === 'user-seeker-1');
    return `${defaultSeeker?.headline || ''} ${defaultSeeker?.bio || ''}`;
  }, [currentUser, users]);

  const getMatchForJob = useCallback(
    (job) => computeJobMatch(activeSeekerSkills, activeSeekerSummary, job),
    [activeSeekerSkills, activeSeekerSummary]
  );

  const value = {
    // Navigation & UI
    activePage,
    authMode,
    setAuthMode,
    navigate,
    selectedJobId,
    setSelectedJobId,
    selectedCompanyId,
    setSelectedCompanyId,
    searchPrefill,
    setSearchPrefill,
    toasts,
    addToast,
    dismissToast,

    // Auth
    currentUser,
    switchDemoRole,
    loginWithEmail,
    registerAccount,
    logout,

    // Data
    users,
    companies,
    categories,
    jobs,
    applications,
    savedJobIds,
    reports,
    roleNotifications,
    unreadCount,

    // Actions
    toggleSaveJob,
    applyToJob,
    withdrawApplication,
    updateSeekerProfile,
    createJob,
    updateJob,
    updateApplicationStatus,
    updateCompanyProfile,
    adminModerateJob,
    adminDeleteJob,
    adminToggleUserStatus,
    adminToggleVerifyCompany,
    adminAddCategory,
    adminDeleteCategory,
    submitReport,
    adminResolveReport,
    markNotificationRead,
    markAllNotificationsRead,
    getMatchForJob,
  };

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used within PortalProvider');
  return ctx;
}
