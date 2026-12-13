import { User } from '../models/User.js';
import { Company } from '../models/Company.js';
import { Job } from '../models/Job.js';
import { Application } from '../models/Application.js';
import { Category } from '../models/Category.js';
import { Report } from '../models/Report.js';
import { SavedJob } from '../models/SavedJob.js';
import { Notification } from '../models/Notification.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { assertObjectId, requireNonEmptyString, validateEnum } from '../middleware/validate.js';

export const getAdminOverview = asyncHandler(async (_req, res) => {
  const [users, companies, jobs, applications, categories, reports, contactMessages] =
    await Promise.all([
      User.find().sort({ createdAt: -1 }),
      Company.find().sort({ createdAt: 1 }),
      Job.find().sort({ createdAt: -1 }),
      Application.find().sort({ createdAt: -1 }),
      Category.find().sort({ createdAt: 1 }),
      Report.find().sort({ createdAt: -1 }),
      ContactMessage.find().sort({ createdAt: -1 }).limit(50),
    ]);

  res.json({
    ok: true,
    users: users.map((u) => u.toJSON()),
    companies: companies.map((c) => c.toJSON()),
    jobs: jobs.map((j) => j.toJSON()),
    applications: applications.map((a) => a.toJSON()),
    categories: categories.map((c) => c.toJSON()),
    reports: reports.map((r) => r.toJSON()),
    contactMessages: contactMessages.map((m) => m.toJSON()),
    stats: {
      totalUsers: users.length,
      totalJobs: jobs.length,
      activeJobs: jobs.filter((j) => j.status === 'Active').length,
      pendingJobs: jobs.filter((j) => j.status === 'Pending Approval').length,
      totalApplications: applications.length,
      openReports: reports.filter((r) => r.status === 'Open').length,
      verifiedCompanies: companies.filter((c) => c.verified).length,
    },
  });
});

export const moderateJob = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'jobId');
  const { status } = req.body || {};
  const validStatus = validateEnum(
    status,
    ['Pending Approval', 'Active', 'Closed', 'Rejected'],
    'status'
  );

  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new AppError('Job posting not found.', 404, 'NOT_FOUND');
  }

  job.status = validStatus;
  await job.save();

  const company = await Company.findById(job.companyId);
  if (company?.ownerId) {
    await Notification.create({
      userId: company.ownerId,
      role: 'employer',
      type: 'moderation',
      title: `Job Post ${validStatus}`,
      message: `Administrator marked "${job.title}" as ${validStatus}.`,
    });
  }

  res.json({ ok: true, job: job.toJSON() });
});

export const deleteJob = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'jobId');
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new AppError('Job posting not found.', 404, 'NOT_FOUND');
  }

  await Promise.all([
    Job.deleteOne({ _id: job._id }),
    Application.deleteMany({ jobId: job._id }),
    SavedJob.deleteMany({ jobId: job._id }),
  ]);

  res.json({ ok: true, message: 'Job post permanently removed.' });
});

export const toggleUserStatus = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'userId');
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('User account not found.', 404, 'NOT_FOUND');
  }
  if (user.role === 'admin') {
    throw new AppError('Administrator accounts cannot be suspended.', 403, 'FORBIDDEN');
  }

  user.status = user.status === 'Active' ? 'Suspended' : 'Active';
  if (user.status === 'Suspended') {
    user.tokenVersion = (user.tokenVersion || 0) + 1;
  }
  await user.save();

  res.json({ ok: true, user: user.toJSON() });
});

export const toggleVerifyCompany = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'companyId');
  const company = await Company.findById(req.params.id);
  if (!company) {
    throw new AppError('Company not found.', 404, 'NOT_FOUND');
  }

  company.verified = !company.verified;
  await company.save();

  res.json({ ok: true, company: company.toJSON() });
});

export const addCategory = asyncHandler(async (req, res) => {
  const { name, description = '', icon = 'Briefcase' } = req.body || {};
  const cleanName = requireNonEmptyString(name, 'Category name', 2, 80);

  const exists = await Category.findOne({
    name: { $regex: `^${cleanName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
  });
  if (exists) {
    throw new AppError('A category with this name already exists.', 409, 'DUPLICATE_CATEGORY');
  }

  const category = await Category.create({
    name: cleanName,
    description:
      typeof description === 'string' && description.trim()
        ? description.trim().slice(0, 240)
        : 'Specialized job category',
    icon: typeof icon === 'string' && icon.trim() ? icon.trim().slice(0, 40) : 'Briefcase',
  });

  res.status(201).json({ ok: true, category: category.toJSON() });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'categoryId');
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new AppError('Category not found.', 404, 'NOT_FOUND');
  }

  await Category.deleteOne({ _id: category._id });
  res.json({ ok: true, message: 'Category removed.' });
});

export const resolveReport = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'reportId');
  const { status } = req.body || {};
  const validStatus = validateEnum(status, ['Resolved', 'Dismissed', 'Open'], 'status');

  const report = await Report.findById(req.params.id);
  if (!report) {
    throw new AppError('Report not found.', 404, 'NOT_FOUND');
  }

  report.status = validStatus;
  await report.save();

  res.json({ ok: true, report: report.toJSON() });
});
