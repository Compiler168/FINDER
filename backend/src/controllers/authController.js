import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { User } from '../models/User.js';
import { Company } from '../models/Company.js';
import { RevokedToken } from '../models/RevokedToken.js';
import { env } from '../config/env.js';
import { signAuthToken } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import {
  requireNonEmptyString,
  sanitizeStringArray,
  validateEmail,
  validateEnum,
} from '../middleware/validate.js';

function makeInitials(name, fallback = 'US') {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
  return letters || fallback;
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role = 'seeker', companyName, headline } = req.body || {};

  if (role === 'admin') {
    throw new AppError('Public administrator registration is not permitted.', 403, 'FORBIDDEN');
  }

  const validRole = validateEnum(role, ['seeker', 'employer'], 'role');
  const cleanName = requireNonEmptyString(name, 'Full name', 2, 100);
  const cleanEmail = validateEmail(email);
  const cleanPassword = requireNonEmptyString(password, 'Password', 6, 128);

  const existing = await User.findOne({ email: cleanEmail });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409, 'DUPLICATE_EMAIL');
  }

  const passwordHash = await bcrypt.hash(cleanPassword, 10);

  const user = await User.create({
    name: cleanName,
    email: cleanEmail,
    passwordHash,
    role: validRole,
    status: 'Active',
    avatarInitials: makeInitials(cleanName, 'US'),
    headline:
      typeof headline === 'string' && headline.trim()
        ? headline.trim().slice(0, 160)
        : validRole === 'employer'
          ? 'Hiring Manager'
          : 'Job Seeker',
    location: 'United Kingdom',
    skills: validRole === 'seeker' ? ['JavaScript', 'React.js', 'Communication'] : [],
  });

  let createdCompany = null;
  if (validRole === 'employer') {
    const cName =
      typeof companyName === 'string' && companyName.trim()
        ? companyName.trim().slice(0, 140)
        : `${cleanName}'s Company`;

    createdCompany = await Company.create({
      name: cName,
      tagline: 'Growing team hiring via Finder',
      industry: 'Technology',
      location: 'Wolverhampton, United Kingdom',
      size: '10–50 employees',
      founded: String(new Date().getFullYear()),
      website: 'https://example.com',
      verified: false,
      accent: '#0D9488',
      initials: makeInitials(cName, 'CO'),
      ownerId: user._id,
      about: `${cName} joined Finder to discover top talent across engineering, design, and operations.`,
    });

    user.companyId = createdCompany._id;
    await user.save();
  }

  const token = signAuthToken(user);

  res.status(201).json({
    ok: true,
    token,
    user: user.toJSON(),
    company: createdCompany ? createdCompany.toJSON() : null,
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};
  const cleanEmail = validateEmail(email);
  const cleanPassword = requireNonEmptyString(password, 'Password', 1, 128);

  const user = await User.findOne({ email: cleanEmail }).select('+passwordHash');
  if (!user) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  if (user.status === 'Suspended') {
    throw new AppError('This account has been suspended by an administrator.', 403, 'ACCOUNT_SUSPENDED');
  }

  const matches = await bcrypt.compare(cleanPassword, user.passwordHash);
  if (!matches) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  const token = signAuthToken(user);

  res.json({
    ok: true,
    token,
    user: user.toJSON(),
  });
});

export const demoLogin = asyncHandler(async (req, res) => {
  if (!env.allowDemoLogin) {
    throw new AppError('Demo sign-in is disabled in this environment.', 403, 'FORBIDDEN');
  }

  const { role } = req.body || {};
  const validRole = validateEnum(role, ['seeker', 'employer', 'admin'], 'role');

  const user = await User.findOne({ role: validRole, status: 'Active' }).sort({ createdAt: 1 });
  if (!user) {
    throw new AppError(`No active demo ${validRole} account found.`, 404, 'NOT_FOUND');
  }

  const token = signAuthToken(user);

  res.json({
    ok: true,
    token,
    user: user.toJSON(),
  });
});

export const logout = asyncHandler(async (req, res) => {
  if (req.auth?.jti && req.auth?.exp) {
    await RevokedToken.updateOne(
      { jti: req.auth.jti },
      { jti: req.auth.jti, expiresAt: new Date(req.auth.exp * 1000) },
      { upsert: true }
    );
  }
  res.json({ ok: true, message: 'Signed out cleanly.' });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({
    ok: true,
    user: req.user.toJSON(),
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const updates = req.body || {};
  const user = req.user;

  if (typeof updates.name === 'string') {
    user.name = requireNonEmptyString(updates.name, 'Name', 2, 100);
    user.avatarInitials = makeInitials(user.name, user.avatarInitials);
  }
  if (typeof updates.headline === 'string') user.headline = updates.headline.trim().slice(0, 160);
  if (typeof updates.location === 'string') user.location = updates.location.trim().slice(0, 120);
  if (typeof updates.phone === 'string') user.phone = updates.phone.trim().slice(0, 40);
  if (typeof updates.bio === 'string') user.bio = updates.bio.trim().slice(0, 2000);
  if (Array.isArray(updates.skills)) {
    user.skills = sanitizeStringArray(updates.skills, 40, 60);
  }
  if (Array.isArray(updates.education)) {
    user.education = updates.education.slice(0, 15).map((e) => ({
      id: String(e.id || `edu-${Date.now()}`),
      degree: requireNonEmptyString(e.degree || '', 'Degree', 1, 140),
      institution: requireNonEmptyString(e.institution || '', 'Institution', 1, 160),
      period: String(e.period || '').trim().slice(0, 60),
      grade: String(e.grade || '').trim().slice(0, 60),
    }));
  }
  if (Array.isArray(updates.experience)) {
    user.experience = updates.experience.slice(0, 20).map((e) => ({
      id: String(e.id || `exp-${Date.now()}`),
      title: requireNonEmptyString(e.title || '', 'Job title', 1, 140),
      company: requireNonEmptyString(e.company || '', 'Company', 1, 140),
      period: String(e.period || '').trim().slice(0, 60),
      description: String(e.description || '').trim().slice(0, 1500),
    }));
  }
  if (Array.isArray(updates.projects)) {
    user.projects = updates.projects.slice(0, 20).map((p) => ({
      id: String(p.id || `proj-${Date.now()}`),
      name: requireNonEmptyString(p.name || '', 'Project name', 1, 140),
      tech: String(p.tech || '').trim().slice(0, 200),
      description: String(p.description || '').trim().slice(0, 1500),
    }));
  }
  if (updates.cvFile && typeof updates.cvFile === 'object') {
    user.cvFile = {
      name: requireNonEmptyString(updates.cvFile.name || '', 'CV file name', 1, 200),
      size: String(updates.cvFile.size || '').trim().slice(0, 40),
      uploadedAt: String(updates.cvFile.uploadedAt || new Date().toISOString().slice(0, 10)).slice(0, 40),
    };
  }

  await user.save();

  res.json({
    ok: true,
    user: user.toJSON(),
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body || {};
  const cleanEmail = validateEmail(email);

  const user = await User.findOne({ email: cleanEmail }).select('+resetTokenHash +resetTokenExpiresAt');
  let rawResetToken = null;

  if (user && user.status === 'Active') {
    rawResetToken = crypto.randomBytes(24).toString('hex');
    user.resetTokenHash = crypto.createHash('sha256').update(rawResetToken).digest('hex');
    user.resetTokenExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();
  }

  const response = {
    ok: true,
    message: 'If an active account exists with that email, password recovery instructions have been issued.',
  };

  if (!env.isProd && rawResetToken) {
    response.resetToken = rawResetToken;
  }

  res.json(response);
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body || {};
  const cleanToken = requireNonEmptyString(token, 'Reset token', 10, 200);
  const cleanPassword = requireNonEmptyString(newPassword, 'New password', 6, 128);

  const tokenHash = crypto.createHash('sha256').update(cleanToken).digest('hex');
  const user = await User.findOne({
    resetTokenHash: tokenHash,
    resetTokenExpiresAt: { $gt: new Date() },
  }).select('+passwordHash +resetTokenHash +resetTokenExpiresAt');

  if (!user) {
    throw new AppError('Invalid or expired password reset token.', 400, 'INVALID_RESET_TOKEN');
  }

  user.passwordHash = await bcrypt.hash(cleanPassword, 10);
  user.resetTokenHash = null;
  user.resetTokenExpiresAt = null;
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  await user.save();

  res.json({ ok: true, message: 'Password updated successfully. You may now sign in.' });
});
