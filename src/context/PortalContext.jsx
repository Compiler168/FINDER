import React, { createContext, useContext, useState, useMemo, useCallback, useEffect } from 'react';
import { computeJobMatch } from '../utils/aiMatcher';
import { apiRequest, getStoredToken, setStoredToken } from '../services/api';

const PortalContext = createContext(null);

const GUEST_SHOWCASE_SKILLS = [
  'React.js',
  'Tailwind CSS',
  'JavaScript',
  'TypeScript',
  'HTML5',
  'CSS3',
  'Git',
  'REST APIs',
  'Figma',
];

const GUEST_SHOWCASE_SUMMARY =
  'Frontend Engineer & React.js Developer building accessible, responsive web applications.';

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
  const [isLoading, setIsLoading] = useState(true);

  // Core Entities (Backed by Express + MongoDB REST APIs)
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [categories, setCategories] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [savedJobIds, setSavedJobIds] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [reports, setReports] = useState([]);

  // Authenticated User State (null = public visitor)
  const [currentUser, setCurrentUser] = useState(null);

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

  const loadPublicCatalog = useCallback(async () => {
    const [jobsRes, compRes, catRes] = await Promise.all([
      apiRequest('/api/jobs?limit=100'),
      apiRequest('/api/companies'),
      apiRequest('/api/categories'),
    ]);
    setJobs(jobsRes.jobs || []);
    setCompanies(compRes.companies || []);
    setCategories(catRes.categories || []);
  }, []);

  const hydrateRoleData = useCallback(async (user) => {
    if (!user) return;
    if (user.role === 'seeker') {
      const [appsRes, savedRes, notifRes, jobsRes] = await Promise.all([
        apiRequest('/api/applications/mine'),
        apiRequest('/api/saved-jobs'),
        apiRequest('/api/notifications'),
        apiRequest('/api/jobs?limit=100'),
      ]);
      setApplications(appsRes.applications || []);
      setSavedJobIds(savedRes.savedJobIds || []);
      setNotifications(notifRes.notifications || []);
      setJobs(jobsRes.jobs || []);
      setUsers([user]);
      setReports([]);
    } else if (user.role === 'employer') {
      const [jobsRes, empAppsRes, notifRes, compRes] = await Promise.all([
        apiRequest('/api/jobs?limit=100'),
        apiRequest('/api/applications/employer'),
        apiRequest('/api/notifications'),
        apiRequest('/api/companies'),
      ]);
      setJobs(jobsRes.jobs || []);
      setApplications(empAppsRes.applications || []);
      setUsers(empAppsRes.candidates || []);
      setNotifications(notifRes.notifications || []);
      setCompanies(compRes.companies || []);
      setSavedJobIds([]);
      setReports([]);
    } else if (user.role === 'admin') {
      const [overviewRes, notifRes] = await Promise.all([
        apiRequest('/api/admin/overview'),
        apiRequest('/api/notifications'),
      ]);
      setUsers(overviewRes.users || []);
      setCompanies(overviewRes.companies || []);
      setJobs(overviewRes.jobs || []);
      setApplications(overviewRes.applications || []);
      setCategories(overviewRes.categories || []);
      setReports(overviewRes.reports || []);
      setNotifications(notifRes.notifications || []);
      setSavedJobIds([]);
    }
  }, []);

  // Bootstrap public data + restore authenticated session on initial load
  useEffect(() => {
    let active = true;
    async function init() {
      try {
        await loadPublicCatalog();
        const token = getStoredToken();
        if (token) {
          try {
            const meRes = await apiRequest('/api/auth/me');
            if (!active) return;
            setCurrentUser(meRes.user);
            await hydrateRoleData(meRes.user);
          } catch {
            setStoredToken('');
            if (active) setCurrentUser(null);
          }
        }
      } catch (err) {
        if (active) {
          addToast(err.message || 'Unable to connect to Finder backend API.', 'error');
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [loadPublicCatalog, hydrateRoleData, addToast]);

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

  // Auth Actions (JWT + MongoDB)
  const loginWithEmail = useCallback(
    async (email, password) => {
      try {
        const res = await apiRequest('/api/auth/login', {
          method: 'POST',
          body: { email, password },
        });
        setStoredToken(res.token);
        setCurrentUser(res.user);
        await hydrateRoleData(res.user);

        if (res.user.role === 'seeker') setActivePage('seeker-dashboard');
        else if (res.user.role === 'employer') setActivePage('employer-dashboard');
        else if (res.user.role === 'admin') setActivePage('admin-dashboard');

        addToast(`Welcome back, ${res.user.name}!`, 'success');
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    },
    [hydrateRoleData, addToast]
  );

  const registerAccount = useCallback(
    async ({ name, email, password, role, companyName, headline }) => {
      try {
        const res = await apiRequest('/api/auth/register', {
          method: 'POST',
          body: { name, email, password, role, companyName, headline },
        });
        setStoredToken(res.token);
        setCurrentUser(res.user);
        if (res.company) {
          setCompanies((prev) => [res.company, ...prev]);
        }
        await hydrateRoleData(res.user);
        setActivePage(res.user.role === 'employer' ? 'employer-dashboard' : 'seeker-dashboard');
        addToast('Account created successfully!', 'success');
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    },
    [hydrateRoleData, addToast]
  );

  const logout = useCallback(async () => {
    try {
      if (getStoredToken()) {
        await apiRequest('/api/auth/logout', { method: 'POST' });
      }
    } catch {
      // Clear local session regardless of server response
    }
    setStoredToken('');
    setCurrentUser(null);
    setApplications([]);
    setSavedJobIds([]);
    setNotifications([]);
    setReports([]);
    setUsers([]);
    setActivePage('home');
    try {
      await loadPublicCatalog();
    } catch {
      // Keep existing public catalog if refresh fails
    }
    addToast('Signed out cleanly', 'info');
  }, [loadPublicCatalog, addToast]);

  const switchDemoRole = useCallback(
    async (role) => {
      if (role === 'guest') {
        await logout();
        addToast('Viewing as public visitor', 'info');
        return { ok: true };
      }
      try {
        const res = await apiRequest('/api/auth/demo', {
          method: 'POST',
          body: { role },
        });
        setStoredToken(res.token);
        setCurrentUser(res.user);
        await hydrateRoleData(res.user);
        if (role === 'seeker') setActivePage('seeker-dashboard');
        if (role === 'employer') setActivePage('employer-dashboard');
        if (role === 'admin') setActivePage('admin-dashboard');
        addToast(`Signed in as ${res.user.name} (${role})`, 'success');
        return { ok: true };
      } catch (err) {
        addToast(err.message, 'error');
        return { ok: false, error: err.message };
      }
    },
    [logout, hydrateRoleData, addToast]
  );

  const forgotPassword = useCallback(async (email) => {
    try {
      const res = await apiRequest('/api/auth/forgot-password', {
        method: 'POST',
        body: { email },
      });
      return { ok: true, message: res.message, resetToken: res.resetToken };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }, []);

  const resetPassword = useCallback(async (token, newPassword) => {
    try {
      const res = await apiRequest('/api/auth/reset-password', {
        method: 'POST',
        body: { token, newPassword },
      });
      return { ok: true, message: res.message };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }, []);

  // Job Seeker Actions
  const toggleSaveJob = useCallback(
    async (jobId) => {
      if (!currentUser) {
        addToast('Please sign in as a Job Seeker to save jobs.', 'warning');
        setActivePage('auth');
        return;
      }
      try {
        const res = await apiRequest(`/api/saved-jobs/${jobId}/toggle`, { method: 'POST' });
        setSavedJobIds(res.savedJobIds || []);
        addToast(
          res.saved ? 'Saved job to your shortlist' : 'Removed from saved jobs',
          res.saved ? 'success' : 'info'
        );
      } catch (err) {
        addToast(err.message, 'error');
      }
    },
    [currentUser, addToast]
  );

  const applyToJob = useCallback(
    async (jobId, coverNote) => {
      if (!currentUser || currentUser.role !== 'seeker') {
        addToast('Sign in with a Job Seeker account to apply.', 'warning');
        setActivePage('auth');
        return false;
      }
      try {
        const res = await apiRequest('/api/applications', {
          method: 'POST',
          body: { jobId, coverNote },
        });
        setApplications((prev) => [res.application, ...prev]);
        setJobs((prev) =>
          prev.map((j) => (j.id === jobId ? { ...j, applicantsCount: j.applicantsCount + 1 } : j))
        );
        const job = jobs.find((j) => j.id === jobId);
        const company = companies.find((c) => c.id === job?.companyId);
        addToast(`Application submitted to ${company?.name || 'employer'}!`, 'success');
        return true;
      } catch (err) {
        addToast(err.message, 'error');
        return false;
      }
    },
    [currentUser, jobs, companies, addToast]
  );

  const withdrawApplication = useCallback(
    async (appId) => {
      try {
        const target = applications.find((a) => a.id === appId);
        await apiRequest(`/api/applications/${appId}`, { method: 'DELETE' });
        setApplications((prev) => prev.filter((a) => a.id !== appId));
        if (target) {
          setJobs((prev) =>
            prev.map((j) =>
              j.id === target.jobId
                ? { ...j, applicantsCount: Math.max(0, j.applicantsCount - 1) }
                : j
            )
          );
        }
        addToast('Application withdrawn', 'info');
      } catch (err) {
        addToast(err.message, 'error');
      }
    },
    [applications, addToast]
  );

  const updateSeekerProfile = useCallback(
    async (updates) => {
      if (!currentUser) return;
      try {
        const res = await apiRequest('/api/auth/me', {
          method: 'PUT',
          body: updates,
        });
        setCurrentUser(res.user);
        setUsers((prev) => prev.map((u) => (u.id === res.user.id ? res.user : u)));
        addToast('Profile updated — AI Match scores refreshed!', 'success');
      } catch (err) {
        addToast(err.message, 'error');
      }
    },
    [currentUser, addToast]
  );

  // Employer Actions
  const createJob = useCallback(
    async (jobInput) => {
      if (!currentUser || currentUser.role !== 'employer') return null;
      try {
        const res = await apiRequest('/api/jobs', {
          method: 'POST',
          body: jobInput,
        });
        setJobs((prev) => [res.job, ...prev]);
        addToast('Job posted and sent to Admin moderation queue!', 'success');
        return res.job;
      } catch (err) {
        addToast(err.message, 'error');
        return null;
      }
    },
    [currentUser, addToast]
  );

  const updateJob = useCallback(
    async (jobId, updates) => {
      try {
        const res = await apiRequest(`/api/jobs/${jobId}`, {
          method: 'PATCH',
          body: updates,
        });
        setJobs((prev) => prev.map((j) => (j.id === jobId ? res.job : j)));
        addToast('Job posting updated', 'success');
      } catch (err) {
        addToast(err.message, 'error');
      }
    },
    [addToast]
  );

  const updateApplicationStatus = useCallback(
    async (appId, status, interviewNote) => {
      try {
        const res = await apiRequest(`/api/applications/${appId}/status`, {
          method: 'PATCH',
          body: { status, interviewNote },
        });
        setApplications((prev) => prev.map((a) => (a.id === appId ? res.application : a)));
        addToast(`Candidate moved to ${status}`, 'success');
      } catch (err) {
        addToast(err.message, 'error');
      }
    },
    [addToast]
  );

  const updateCompanyProfile = useCallback(
    async (companyId, updates) => {
      try {
        const res = await apiRequest(`/api/companies/${companyId}`, {
          method: 'PATCH',
          body: updates,
        });
        setCompanies((prev) => prev.map((c) => (c.id === companyId ? res.company : c)));
        addToast('Company profile updated', 'success');
      } catch (err) {
        addToast(err.message, 'error');
      }
    },
    [addToast]
  );

  // Admin Actions
  const adminModerateJob = useCallback(
    async (jobId, status) => {
      try {
        const res = await apiRequest(`/api/admin/jobs/${jobId}/moderate`, {
          method: 'PATCH',
          body: { status },
        });
        setJobs((prev) => prev.map((j) => (j.id === jobId ? res.job : j)));
        addToast(`Job post marked as ${status}`, status === 'Active' ? 'success' : 'warning');
      } catch (err) {
        addToast(err.message, 'error');
      }
    },
    [addToast]
  );

  const adminDeleteJob = useCallback(
    async (jobId) => {
      try {
        await apiRequest(`/api/admin/jobs/${jobId}`, { method: 'DELETE' });
        setJobs((prev) => prev.filter((j) => j.id !== jobId));
        setApplications((prev) => prev.filter((a) => a.jobId !== jobId));
        addToast('Job post permanently removed', 'info');
      } catch (err) {
        addToast(err.message, 'error');
      }
    },
    [addToast]
  );

  const adminToggleUserStatus = useCallback(
    async (userId) => {
      try {
        const res = await apiRequest(`/api/admin/users/${userId}/status`, { method: 'PATCH' });
        setUsers((prev) => prev.map((u) => (u.id === userId ? res.user : u)));
        addToast(
          `${res.user.name} is now ${res.user.status}`,
          res.user.status === 'Active' ? 'success' : 'warning'
        );
      } catch (err) {
        addToast(err.message, 'error');
      }
    },
    [addToast]
  );

  const adminToggleVerifyCompany = useCallback(
    async (companyId) => {
      try {
        const res = await apiRequest(`/api/admin/companies/${companyId}/verify`, {
          method: 'PATCH',
        });
        setCompanies((prev) => prev.map((c) => (c.id === companyId ? res.company : c)));
        addToast('Company verification status updated', 'success');
      } catch (err) {
        addToast(err.message, 'error');
      }
    },
    [addToast]
  );

  const adminAddCategory = useCallback(
    async (name, description) => {
      if (!name.trim()) return;
      try {
        const res = await apiRequest('/api/admin/categories', {
          method: 'POST',
          body: { name: name.trim(), description: description.trim() },
        });
        setCategories((prev) => [...prev, res.category]);
        addToast(`Category "${res.category.name}" added`, 'success');
      } catch (err) {
        addToast(err.message, 'error');
      }
    },
    [addToast]
  );

  const adminDeleteCategory = useCallback(
    async (catId) => {
      try {
        await apiRequest(`/api/admin/categories/${catId}`, { method: 'DELETE' });
        setCategories((prev) => prev.filter((c) => c.id !== catId));
        addToast('Category removed', 'info');
      } catch (err) {
        addToast(err.message, 'error');
      }
    },
    [addToast]
  );

  const submitReport = useCallback(
    async ({ targetType, targetId, targetTitle, reason, severity = 'Medium' }) => {
      try {
        const res = await apiRequest('/api/reports', {
          method: 'POST',
          body: { targetType, targetId, targetTitle, reason, severity },
        });
        if (currentUser?.role === 'admin') {
          setReports((prev) => [res.report, ...prev]);
        }
        addToast('Report submitted to moderation team', 'success');
      } catch (err) {
        addToast(err.message, 'error');
      }
    },
    [currentUser, addToast]
  );

  const adminResolveReport = useCallback(
    async (reportId, status) => {
      try {
        const res = await apiRequest(`/api/admin/reports/${reportId}`, {
          method: 'PATCH',
          body: { status },
        });
        setReports((prev) => prev.map((r) => (r.id === reportId ? res.report : r)));
        addToast(`Report marked as ${status}`, 'success');
      } catch (err) {
        addToast(err.message, 'error');
      }
    },
    [addToast]
  );

  // Notifications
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

  const markNotificationRead = useCallback(
    async (id) => {
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
      try {
        await apiRequest(`/api/notifications/${id}/read`, { method: 'PATCH' });
      } catch (err) {
        addToast(err.message, 'error');
      }
    },
    [addToast]
  );

  const markAllNotificationsRead = useCallback(async () => {
    if (!currentUser) return;
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    try {
      await apiRequest('/api/notifications/read-all', { method: 'PATCH' });
      addToast('All notifications marked as read', 'info');
    } catch (err) {
      addToast(err.message, 'error');
    }
  }, [currentUser, addToast]);

  // Derived AI Match helper
  const activeSeekerSkills = useMemo(() => {
    if (currentUser?.role === 'seeker') return currentUser.skills || [];
    return GUEST_SHOWCASE_SKILLS;
  }, [currentUser]);

  const activeSeekerSummary = useMemo(() => {
    if (currentUser?.role === 'seeker') {
      return `${currentUser.headline || ''} ${currentUser.bio || ''}`;
    }
    return GUEST_SHOWCASE_SUMMARY;
  }, [currentUser]);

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
    isLoading,

    // Auth
    currentUser,
    switchDemoRole,
    loginWithEmail,
    registerAccount,
    logout,
    forgotPassword,
    resetPassword,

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
  if (!ctx) throw new Error('usePortal must be used inside PortalProvider');
  return ctx;
}
