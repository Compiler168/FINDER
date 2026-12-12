import React from 'react';
import { PortalProvider, usePortal } from './context/PortalContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { ToastContainer } from './components/ui/ToastContainer';

import { HomePage } from './pages/HomePage';
import { JobsPage } from './pages/JobsPage';
import { JobDetailPage } from './pages/JobDetailPage';
import { CompaniesPage, CompanyDetailPage } from './pages/CompaniesPage';
import { AuthPage } from './pages/AuthPage';

import { SeekerDashboardPage } from './pages/seeker/SeekerDashboardPage';
import { SeekerAIMatchPage } from './pages/seeker/SeekerAIMatchPage';
import { SeekerApplicationsPage } from './pages/seeker/SeekerApplicationsPage';
import { SeekerSavedPage } from './pages/seeker/SeekerSavedPage';
import { SeekerProfilePage } from './pages/seeker/SeekerProfilePage';
import { CVBuilderPage } from './pages/seeker/CVBuilderPage';

import { EmployerDashboardPage } from './pages/employer/EmployerDashboardPage';
import { EmployerJobsPage } from './pages/employer/EmployerJobsPage';
import { EmployerPostJobPage } from './pages/employer/EmployerPostJobPage';
import { EmployerApplicantsPage } from './pages/employer/EmployerApplicantsPage';
import { EmployerCompanyPage } from './pages/employer/EmployerCompanyPage';

import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminJobsPage } from './pages/admin/AdminJobsPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminApplicationsPage } from './pages/admin/AdminApplicationsPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';

function UserRoleGuard({ requiredRole, children }) {
  const { currentUser, navigate } = usePortal();

  if (currentUser?.role === requiredRole) {
    return children;
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <div className="panel-card p-8 text-center space-y-4">
        <h2 className="font-display text-xl font-bold text-[#0F1E36]">Sign in required</h2>
        <p className="text-sm text-[#3B4F6B]">
          Please sign in with a <strong className="text-[#0F1E36]">{requiredRole}</strong> account
          to open this workspace.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <button type="button" onClick={() => navigate('auth')} className="btn-primary text-xs">
            Go to Sign In
          </button>
          <button type="button" onClick={() => navigate('home')} className="btn-secondary text-xs">
            Back Home
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Isolated Administrator Experience:
 * Rendered ONLY when an authorized admin user is authenticated.
 * Completely detached from the public website navigation and footer.
 */
function AdminExperience() {
  const { activePage } = usePortal();

  switch (activePage) {
    case 'admin-jobs':
      return <AdminJobsPage />;
    case 'admin-users':
      return <AdminUsersPage />;
    case 'admin-categories':
      return <AdminCategoriesPage />;
    case 'admin-applications':
      return <AdminApplicationsPage />;
    case 'admin-reports':
      return <AdminReportsPage />;
    case 'admin-dashboard':
    default:
      return <AdminDashboardPage />;
  }
}

/**
 * Normal User & Public Website Experience:
 * Never exposes any Admin navigation, buttons, or management components.
 */
function PublicAndUserExperience() {
  const { activePage } = usePortal();

  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return <HomePage />;
      case 'jobs':
        return <JobsPage />;
      case 'job-detail':
        return <JobDetailPage />;
      case 'companies':
        return <CompaniesPage />;
      case 'company-detail':
        return <CompanyDetailPage />;
      case 'auth':
        return <AuthPage />;
      case 'seeker-cv':
        return <CVBuilderPage />;

      case 'seeker-dashboard':
        return (
          <UserRoleGuard requiredRole="seeker">
            <SeekerDashboardPage />
          </UserRoleGuard>
        );
      case 'seeker-ai':
        return (
          <UserRoleGuard requiredRole="seeker">
            <SeekerAIMatchPage />
          </UserRoleGuard>
        );
      case 'seeker-applications':
        return (
          <UserRoleGuard requiredRole="seeker">
            <SeekerApplicationsPage />
          </UserRoleGuard>
        );
      case 'seeker-saved':
        return (
          <UserRoleGuard requiredRole="seeker">
            <SeekerSavedPage />
          </UserRoleGuard>
        );
      case 'seeker-profile':
        return (
          <UserRoleGuard requiredRole="seeker">
            <SeekerProfilePage />
          </UserRoleGuard>
        );

      case 'employer-dashboard':
        return (
          <UserRoleGuard requiredRole="employer">
            <EmployerDashboardPage />
          </UserRoleGuard>
        );
      case 'employer-jobs':
        return (
          <UserRoleGuard requiredRole="employer">
            <EmployerJobsPage />
          </UserRoleGuard>
        );
      case 'employer-post':
        return (
          <UserRoleGuard requiredRole="employer">
            <EmployerPostJobPage />
          </UserRoleGuard>
        );
      case 'employer-applicants':
        return (
          <UserRoleGuard requiredRole="employer">
            <EmployerApplicantsPage />
          </UserRoleGuard>
        );
      case 'employer-company':
        return (
          <UserRoleGuard requiredRole="employer">
            <EmployerCompanyPage />
          </UserRoleGuard>
        );

      default:
        return <HomePage />;
    }
  };

  return (
    <div id="top" className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1">{renderPage()}</div>
      <Footer />
    </div>
  );
}

function AppRouter() {
  const { currentUser } = usePortal();

  // Strict frontend separation: Admin role enters isolated Admin Console; everyone else sees normal website.
  if (currentUser?.role === 'admin') {
    return <AdminExperience />;
  }
  return <PublicAndUserExperience />;
}

export default function App() {
  return (
    <PortalProvider>
      <AppRouter />
      <ToastContainer />
    </PortalProvider>
  );
}
