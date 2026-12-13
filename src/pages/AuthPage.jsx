import React, { useState } from 'react';
import {
  Lock,
  Mail,
  User,
  Briefcase,
  ArrowRight,
  KeyRound,
  CheckCircle2,
  Building2,
  Shield,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';

export function AuthPage() {
  const {
    loginWithEmail,
    registerAccount,
    switchDemoRole,
    forgotPassword,
    resetPassword,
    addToast,
    authMode,
    setAuthMode,
  } = usePortal();

  const mode = authMode || 'login';
  const setMode = setAuthMode;
  const [role, setRole] = useState('seeker');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [headline, setHeadline] = useState('');
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }
    setSubmitting(true);
    const res = await loginWithEmail(email, password);
    setSubmitting(false);
    if (!res.ok) setError(res.error);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || password.length < 6) {
      setError('Please fill all required fields (password minimum 6 characters).');
      return;
    }
    setSubmitting(true);
    const res = await registerAccount({ name, email, password, role, companyName, headline });
    setSubmitting(false);
    if (!res.ok) setError(res.error);
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    if (!resetSent) {
      if (!email.trim()) {
        setError('Please enter your registered email address.');
        return;
      }
      setSubmitting(true);
      const res = await forgotPassword(email);
      setSubmitting(false);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setResetSent(true);
      if (res.resetToken) setResetToken(res.resetToken);
      addToast(res.message || `Password reset instructions sent to ${email}`, 'info');
      return;
    }

    if (!resetToken.trim() || newPassword.length < 6) {
      setError('Please enter your reset token and a new password (min 6 characters).');
      return;
    }
    setSubmitting(true);
    const res = await resetPassword(resetToken, newPassword);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    addToast(res.message, 'success');
    setResetSent(false);
    setResetToken('');
    setNewPassword('');
    setMode('login');
  };

  if (mode === 'admin') {
    return (
      <div className="mx-auto max-w-md px-4 py-14 animate-fade-in">
        <div className="panel-card p-7 space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0D9488] to-[#0284C7] text-[#0F1E36] shadow-sm">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-[#0F1E36]">
                Administrator Sign In
              </h1>
              <p className="text-xs text-[#3B4F6B]">Restricted to authorized platform staff</p>
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-[#DCEFEA] border border-[#8FD3C7] px-4 py-2.5 text-xs text-[#0F534C]">
              {error}
            </div>
          )}

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setError('');
              if (!email.trim() || !password.trim()) {
                setError('Please enter your administrator email and password.');
                return;
              }
              setSubmitting(true);
              const res = await loginWithEmail(email, password);
              setSubmitting(false);
              if (!res.ok) setError(res.error);
            }}
            className="space-y-3.5"
          >
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#3B4F6B]">Admin Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@finder.dev"
                className="input-field"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#3B4F6B]">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter staff password"
                className="input-field"
              />
            </div>
            <button type="submit" className="btn-cta w-full py-2.5">
              Access Admin Console
            </button>
          </form>

          <div className="pt-2 border-t border-[#C8D6E5] flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => switchDemoRole('admin')}
              className="font-semibold text-[#1D4ED8] hover:text-[#1D4ED8]"
            >
              Demo Admin Access
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className="text-[#3B4F6B] hover:text-[#0F1E36]"
            >
              ← Back to User Sign In
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 panel-card p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-1.5 rounded-xl bg-[#EBF1F7] p-1 border border-[#C8D6E5]">
            {[
              { id: 'login', label: 'Sign In' },
              { id: 'register', label: 'Create Account' },
              { id: 'reset', label: 'Reset Password' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMode(tab.id);
                  setError('');
                  setResetSent(false);
                }}
                className={`flex-1 rounded-lg py-2 text-xs sm:text-sm font-semibold transition-all ${
                  mode === tab.id
                    ? 'bg-[#E4ECF4] text-[#0F1E36] shadow-sm'
                    : 'text-[#3B4F6B] hover:text-[#0F1E36]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {error && (
            <div className="rounded-xl bg-[#DCEFEA] border border-[#8FD3C7] px-4 py-3 text-xs text-[#0F534C]">
              {error}
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#0F1E36]">Welcome back</h1>
                <p className="text-sm text-[#3B4F6B] mt-1">
                  Sign in to manage your job applications, resume, or company listings.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#3B4F6B]">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-[#1D4ED8]" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#3B4F6B]">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#1D4ED8]" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-[#60748E]">Protected sign-in</span>
                <button
                  type="button"
                  onClick={() => setMode('reset')}
                  className="font-semibold text-[#1D4ED8] hover:text-[#1D4ED8]"
                >
                  Forgot password?
                </button>
              </div>

              <button type="submit" className="btn-primary w-full py-3">
                <span>Sign In</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}

          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#0F1E36]">
                  Create your Finder account
                </h1>
                <p className="text-sm text-[#3B4F6B] mt-1">
                  Tell us whether you&apos;re looking for work or hiring for a team.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('seeker')}
                  className={`rounded-xl border p-3.5 text-left transition-all ${
                    role === 'seeker'
                      ? 'bg-[#EBF1F7] border-[#0D9488] text-[#0F1E36]'
                      : 'bg-[#E4ECF4] border-[#C8D6E5] text-[#3B4F6B]'
                  }`}
                >
                  <User className="h-4 w-4 text-[#1D4ED8] mb-1.5" />
                  <p className="text-xs font-bold">Job Seeker</p>
                  <p className="text-[11px] opacity-80">Find jobs &amp; build CV</p>
                </button>

                <button
                  type="button"
                  onClick={() => setRole('employer')}
                  className={`rounded-xl border p-3.5 text-left transition-all ${
                    role === 'employer'
                      ? 'bg-[#D6EFEA] border-[#DCEFEA]/55 text-[#0F1E36]'
                      : 'bg-[#E4ECF4] border-[#C8D6E5] text-[#3B4F6B]'
                  }`}
                >
                  <Briefcase className="h-4 w-4 text-[#0D9488] mb-1.5" />
                  <p className="text-xs font-bold">Employer</p>
                  <p className="text-[11px] opacity-80">Post jobs &amp; hire</p>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#3B4F6B]">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ayesha Noor"
                    className="input-field"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#3B4F6B]">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ayesha@mail.com"
                    className="input-field"
                  />
                </div>
              </div>

              {role === 'employer' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#3B4F6B]">Company Name</label>
                  <div className="relative">
                    <Building2 className="absolute left-3.5 top-3 h-4 w-4 text-[#0D9488]" />
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. Horizon Tech Pvt Ltd"
                      className="input-field pl-10"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#3B4F6B]">Role / Headline</label>
                  <input
                    type="text"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder={role === 'employer' ? 'Talent Recruiter' : 'Frontend Developer'}
                    className="input-field"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#3B4F6B]">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="input-field"
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary w-full py-3">
                Create {role === 'employer' ? 'Employer' : 'Job Seeker'} Account
              </button>
            </form>
          )}

          {mode === 'reset' && (
            <form onSubmit={handleReset} className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EBF1F7] text-[#1D4ED8]">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="font-display text-xl font-bold text-[#0F1E36]">Reset Password</h1>
                  <p className="text-xs text-[#3B4F6B]">
                    We&apos;ll send recovery instructions to your inbox
                  </p>
                </div>
              </div>

              {resetSent ? (
                <div className="space-y-3">
                  <div className="rounded-xl bg-[#D6EFEA] border border-[#82CCC4] p-4 flex items-start gap-3 text-sm text-[#0F1E36]">
                    <CheckCircle2 className="h-5 w-5 text-[#0D9488] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Recovery token issued</p>
                      <p className="text-xs text-[#3B4F6B] mt-1">
                        Enter the recovery token for <span className="font-mono">{email}</span> and
                        choose a new password.
                      </p>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    placeholder="Recovery token"
                    className="input-field font-mono text-xs"
                  />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="New password (min 6 characters)"
                    className="input-field"
                  />
                  <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                    {submitting ? 'Updating Password...' : 'Update Password'}
                  </button>
                </div>
              ) : (
                <>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your registered email"
                    className="input-field"
                  />
                  <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                    {submitting ? 'Sending...' : 'Send Recovery Link'}
                  </button>
                </>
              )}
            </form>
          )}
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="panel-card p-6 space-y-4 bg-[#EBF1F7]">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0F1E36]">
                Try a Sample Account
              </h2>
              <p className="text-xs text-[#3B4F6B] mt-1">
                Explore the Job Seeker or Employer experience right away with pre-filled sample data.
              </p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => switchDemoRole('seeker')}
                className="w-full rounded-xl bg-[#F6F9FC] hover:bg-[#EBF1F7] border border-[#C8D6E5] hover:border-[#0D9488] p-4 text-left transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#DCEFEA] text-[#0D9488]">
                    <User className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#0F1E36]">Continue as Job Seeker</p>
                    <p className="text-xs text-[#3B4F6B]">Browse matches, apply &amp; export CV</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-[#1D4ED8]" />
              </button>

              <button
                type="button"
                onClick={() => switchDemoRole('employer')}
                className="w-full rounded-xl bg-[#F6F9FC] hover:bg-[#EBF1F7] border border-[#C8D6E5] hover:border-[#0D9488] p-4 text-left transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#DCEFEA]/20 text-[#0D9488]">
                    <Briefcase className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#0F1E36]">Continue as Employer</p>
                    <p className="text-xs text-[#3B4F6B]">Post openings &amp; shortlist candidates</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-[#0D9488]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
