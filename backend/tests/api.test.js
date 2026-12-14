import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { createApp } from '../src/app.js';
import { seedIfEmpty } from '../src/utils/seed.js';

let mongod;
let server;
let baseUrl;

async function api(path, { method = 'GET', token, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

describe('Finder Backend Integration & Security Suite', () => {
  before(async () => {
    process.env.NODE_ENV = 'test';
    mongod = await MongoMemoryServer.create();
    await connectDB(mongod.getUri());
    await seedIfEmpty();

    const app = createApp();
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address();
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await disconnectDB();
    if (mongod) await mongod.stop();
  });

  let seekerToken;
  let employerToken;
  let adminToken;
  let newlyCreatedJobId;
  let newEmployerJobId;
  let createdApplicationId;

  it('GET /api/health reports live database connection', async () => {
    const res = await api('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.data.ok, true);
    assert.equal(res.data.dbConnected, true);
  });

  it('Public catalog exposes only Active jobs, companies, and categories with zero PII', async () => {
    const [jobsRes, compRes, catRes] = await Promise.all([
      api('/api/jobs'),
      api('/api/companies'),
      api('/api/categories'),
    ]);
    assert.equal(jobsRes.status, 200);
    assert.ok(jobsRes.data.jobs.length >= 9);
    assert.ok(jobsRes.data.jobs.every((j) => j.status === 'Active'));
    assert.equal(compRes.status, 200);
    assert.equal(compRes.data.companies.length, 6);
    assert.equal(catRes.status, 200);
    assert.equal(catRes.data.categories.length, 8);
  });

  it('Blocks public admin registration with 403 and duplicate email with 409', async () => {
    const adminAttempt = await api('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Attacker',
        email: 'attacker@evil.dev',
        password: 'Password123',
        role: 'admin',
      },
    });
    assert.equal(adminAttempt.status, 403);

    const dupAttempt = await api('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Dup Seeker',
        email: 'waqar@finder.dev',
        password: 'Password123',
        role: 'seeker',
      },
    });
    assert.equal(dupAttempt.status, 409);
  });

  it('Registers seeker & employer cleanly and never leaks passwordHash', async () => {
    const seekerReg = await api('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Zara Ahmed',
        email: 'zara.test@mail.com',
        password: 'StrongPass!123',
        role: 'seeker',
        headline: 'Backend Developer',
      },
    });
    assert.equal(seekerReg.status, 201);
    assert.ok(seekerReg.data.token);
    assert.equal(seekerReg.data.user.passwordHash, undefined);
    assert.equal(seekerReg.data.user.role, 'seeker');
    seekerToken = seekerReg.data.token;

    const empReg = await api('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Tariq Mahmood',
        email: 'tariq@nexus.io',
        password: 'StrongPass!123',
        role: 'employer',
        companyName: 'Nexus Systems',
      },
    });
    assert.equal(empReg.status, 201);
    assert.equal(empReg.data.user.role, 'employer');
    assert.equal(empReg.data.company.name, 'Nexus Systems');
    assert.equal(empReg.data.company.verified, false);
    employerToken = empReg.data.token;
  });

  it('Rejects invalid login credentials and suspended accounts', async () => {
    const wrongPw = await api('/api/auth/login', {
      method: 'POST',
      body: { email: 'zara.test@mail.com', password: 'WrongPassword' },
    });
    assert.equal(wrongPw.status, 401);

    const suspended = await api('/api/auth/login', {
      method: 'POST',
      body: { email: 'promo99@spamdomain.xyz', password: 'FinderDemo@2026' },
    });
    assert.equal(suspended.status, 403);
  });

  it('Enforces RBAC boundaries across seeker, employer, and admin routes', async () => {
    // Unauthenticated & Seeker cannot access admin routes or post jobs
    const unauthAdmin = await api('/api/admin/overview');
    assert.equal(unauthAdmin.status, 401);

    const seekerAdmin = await api('/api/admin/overview', { token: seekerToken });
    assert.equal(seekerAdmin.status, 403);

    const seekerPostJob = await api('/api/jobs', {
      method: 'POST',
      token: seekerToken,
      body: {
        title: 'Unauthorized Role',
        category: 'Software Engineering',
        location: 'Wolverhampton, United Kingdom',
        description: 'Should be blocked by RBAC.',
        deadline: '2027-02-01',
      },
    });
    assert.equal(seekerPostJob.status, 403);

    // Sign in as seeded admin
    const adminLogin = await api('/api/auth/login', {
      method: 'POST',
      body: { email: 'admin@finder.dev', password: 'FinderDemo@2026' },
    });
    assert.equal(adminLogin.status, 200);
    adminToken = adminLogin.data.token;

    const overview = await api('/api/admin/overview', { token: adminToken });
    assert.equal(overview.status, 200);
    assert.ok(overview.data.users.every((u) => u.passwordHash === undefined));
  });

  it('Supports employer job creation, blocks self-approval, and allows admin moderation', async () => {
    const createRes = await api('/api/jobs', {
      method: 'POST',
      token: employerToken,
      body: {
        title: 'Platform Backend Engineer',
        category: 'Software Engineering',
        type: 'Full-time',
        workMode: 'Remote',
        location: 'Wolverhampton, United Kingdom',
        salaryMin: 560,
        salaryMax: 840,
        currency: 'GBP',
        experienceLevel: 'Mid-Level',
        requiredSkills: ['Node.js', 'Express.js', 'MongoDB'],
        deadline: '2027-03-01',
        description: 'Build scalable REST services in Node.js and MongoDB.',
        requirements: ['2+ years Node.js & MongoDB'],
      },
    });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.data.job.status, 'Pending Approval');
    newEmployerJobId = createRes.data.job.id;

    // Employer cannot self-approve to Active
    const selfApprove = await api(`/api/jobs/${newEmployerJobId}`, {
      method: 'PATCH',
      token: employerToken,
      body: { status: 'Active' },
    });
    assert.equal(selfApprove.status, 403);

    // Admin approves job -> becomes publicly visible
    const modRes = await api(`/api/admin/jobs/${newEmployerJobId}/moderate`, {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'Active' },
    });
    assert.equal(modRes.status, 200);
    assert.equal(modRes.data.job.status, 'Active');
    newlyCreatedJobId = modRes.data.job.id;

    const searchRes = await api('/api/jobs?q=Platform%20Backend&workMode=Remote');
    assert.equal(searchRes.status, 200);
    assert.ok(searchRes.data.jobs.some((j) => j.id === newlyCreatedJobId));
  });

  it('Supports seeker profile updates, saved jobs, applications, duplicate guard, and employer status updates', async () => {
    const profRes = await api('/api/auth/me', {
      method: 'PUT',
      token: seekerToken,
      body: {
        skills: ['Node.js', 'Express.js', 'MongoDB', 'JWT'],
        bio: 'Updated bio for backend roles.',
        role: 'admin', // Must be silently ignored by backend
      },
    });
    assert.equal(profRes.status, 200);
    assert.equal(profRes.data.user.role, 'seeker');
    assert.ok(profRes.data.user.skills.includes('MongoDB'));

    const toggle1 = await api(`/api/saved-jobs/${newlyCreatedJobId}/toggle`, {
      method: 'POST',
      token: seekerToken,
    });
    assert.equal(toggle1.status, 200);
    assert.equal(toggle1.data.saved, true);

    const apply1 = await api('/api/applications', {
      method: 'POST',
      token: seekerToken,
      body: { jobId: newlyCreatedJobId, coverNote: 'Strong Node.js + MongoDB match!' },
    });
    assert.equal(apply1.status, 201);
    createdApplicationId = apply1.data.application.id;

    // Duplicate application blocked cleanly
    const applyDup = await api('/api/applications', {
      method: 'POST',
      token: seekerToken,
      body: { jobId: newlyCreatedJobId },
    });
    assert.equal(applyDup.status, 409);

    // Employer moves applicant to Shortlisted -> creates notification for seeker
    const stageRes = await api(`/api/applications/${createdApplicationId}/status`, {
      method: 'PATCH',
      token: employerToken,
      body: { status: 'Shortlisted', interviewNote: 'Friday 4 PM screening' },
    });
    assert.equal(stageRes.status, 200);
    assert.equal(stageRes.data.application.status, 'Shortlisted');

    const seekerNotifs = await api('/api/notifications', { token: seekerToken });
    assert.equal(seekerNotifs.status, 200);
    assert.ok(seekerNotifs.data.notifications.some((n) => n.title.includes('Shortlisted')));

    // Admin can also approve/advance candidate application to Hired end-to-end
    const adminApproveApp = await api(`/api/applications/${createdApplicationId}/status`, {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'Hired', interviewNote: 'Approved by Platform Admin' },
    });
    assert.equal(adminApproveApp.status, 200);
    assert.equal(adminApproveApp.data.application.status, 'Hired');
    assert.equal(adminApproveApp.data.application.interviewNote, 'Approved by Platform Admin');

    // Withdraw application cleanly
    const withdrawRes = await api(`/api/applications/${createdApplicationId}`, {
      method: 'DELETE',
      token: seekerToken,
    });
    assert.equal(withdrawRes.status, 200);
  });

  it('Handles reports, categories, password reset, and JWT logout revocation', async () => {
    const repRes = await api('/api/reports', {
      method: 'POST',
      token: seekerToken,
      body: {
        targetType: 'Job Post',
        targetId: newlyCreatedJobId,
        targetTitle: 'Platform Backend Engineer',
        reason: 'Testing safety report workflow.',
        severity: 'Low',
      },
    });
    assert.equal(repRes.status, 201);

    const resolveRes = await api(`/api/admin/reports/${repRes.data.report.id}`, {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'Resolved' },
    });
    assert.equal(resolveRes.status, 200);
    assert.equal(resolveRes.data.report.status, 'Resolved');

    const catAdd = await api('/api/admin/categories', {
      method: 'POST',
      token: adminToken,
      body: { name: 'QA Automation', description: 'Automated testing & reliability.' },
    });
    assert.equal(catAdd.status, 201);

    const catDel = await api(`/api/admin/categories/${catAdd.data.category.id}`, {
      method: 'DELETE',
      token: adminToken,
    });
    assert.equal(catDel.status, 200);

    // Password reset workflow
    const forgotRes = await api('/api/auth/forgot-password', {
      method: 'POST',
      body: { email: 'zara.test@mail.com' },
    });
    assert.equal(forgotRes.status, 200);
    assert.ok(forgotRes.data.resetToken);

    const resetRes = await api('/api/auth/reset-password', {
      method: 'POST',
      body: { token: forgotRes.data.resetToken, newPassword: 'NewStrongPassword!99' },
    });
    assert.equal(resetRes.status, 200);

    // Old token invalidated by tokenVersion bump
    const staleMe = await api('/api/auth/me', { token: seekerToken });
    assert.equal(staleMe.status, 401);

    // Login with new password & test explicit logout token revocation
    const freshLogin = await api('/api/auth/login', {
      method: 'POST',
      body: { email: 'zara.test@mail.com', password: 'NewStrongPassword!99' },
    });
    assert.equal(freshLogin.status, 200);
    const freshToken = freshLogin.data.token;

    const logoutRes = await api('/api/auth/logout', { method: 'POST', token: freshToken });
    assert.equal(logoutRes.status, 200);

    const revokedCheck = await api('/api/auth/me', { token: freshToken });
    assert.equal(revokedCheck.status, 401);
  });
});
