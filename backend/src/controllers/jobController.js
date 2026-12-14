import { Job } from '../models/Job.js';
import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import {
  assertObjectId,
  requireNonEmptyString,
  sanitizeStringArray,
  validateEnum,
} from '../middleware/validate.js';

export const listJobs = asyncHandler(async (req, res) => {
  const {
    q,
    category,
    location,
    type,
    workMode,
    experienceLevel,
    minSalary,
    companyId,
    status,
    sort = 'latest',
    page = '1',
    limit = '50',
  } = req.query;

  const filter = {};

  // Role-scoped visibility enforcement
  if (req.user?.role === 'admin') {
    if (status) filter.status = status;
  } else if (req.user?.role === 'employer' && req.user.companyId) {
    if (companyId && String(companyId) === req.user.companyId.toString()) {
      filter.companyId = req.user.companyId;
      if (status) filter.status = status;
    } else {
      filter.$or = [{ status: 'Active' }, { companyId: req.user.companyId }];
    }
  } else {
    filter.status = 'Active';
  }

  if (category && category !== 'All') filter.category = String(category);
  if (type && type !== 'All') filter.type = String(type);
  if (workMode && workMode !== 'All') filter.workMode = String(workMode);
  if (experienceLevel && experienceLevel !== 'All') filter.experienceLevel = String(experienceLevel);
  if (companyId && !(req.user?.role === 'employer' && !filter.companyId)) {
    assertObjectId(String(companyId), 'companyId');
    filter.companyId = String(companyId);
  }
  if (location && String(location).trim()) {
    filter.location = { $regex: String(location).trim(), $options: 'i' };
  }
  if (minSalary && Number(minSalary) > 0) {
    filter.salaryMax = { $gte: Number(minSalary) };
  }
  if (q && String(q).trim()) {
    const safeRegex = String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const keywordMatch = [
      { title: { $regex: safeRegex, $options: 'i' } },
      { description: { $regex: safeRegex, $options: 'i' } },
      { location: { $regex: safeRegex, $options: 'i' } },
      { requiredSkills: { $regex: safeRegex, $options: 'i' } },
    ];
    if (filter.$or) {
      filter.$and = [{ $or: filter.$or }, { $or: keywordMatch }];
      delete filter.$or;
    } else {
      filter.$or = keywordMatch;
    }
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 50));
  const skip = (pageNum - 1) * limitNum;

  const sortOrder = sort === 'salary' ? { salaryMax: -1, createdAt: -1 } : { featured: -1, createdAt: -1 };

  const [jobs, total] = await Promise.all([
    Job.find(filter).sort(sortOrder).skip(skip).limit(limitNum),
    Job.countDocuments(filter),
  ]);

  res.json({
    ok: true,
    jobs: jobs.map((j) => j.toJSON()),
    pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) },
  });
});

export const getJobById = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'jobId');
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new AppError('Job posting not found.', 404, 'NOT_FOUND');
  }

  const isOwner =
    req.user?.role === 'employer' &&
    req.user.companyId &&
    job.companyId.toString() === req.user.companyId.toString();

  if (job.status !== 'Active' && req.user?.role !== 'admin' && !isOwner) {
    throw new AppError('Job posting not found.', 404, 'NOT_FOUND');
  }

  res.json({ ok: true, job: job.toJSON() });
});

export const createJob = asyncHandler(async (req, res) => {
  if (!req.user.companyId) {
    throw new AppError('Employer account must be linked to a company profile.', 400, 'COMPANY_REQUIRED');
  }

  const body = req.body || {};
  const title = requireNonEmptyString(body.title, 'Job title', 3, 160);
  const category = requireNonEmptyString(body.category, 'Category', 2, 80);
  const type = validateEnum(body.type || 'Full-time', ['Full-time', 'Part-time', 'Internship', 'Contract'], 'type');
  const workMode = validateEnum(body.workMode || 'Hybrid', ['Remote', 'Hybrid', 'On-site'], 'workMode');
  const location = requireNonEmptyString(body.location, 'Location', 2, 120);
  const experienceLevel = validateEnum(
    body.experienceLevel || 'Mid-Level',
    ['Fresher', 'Junior', 'Mid-Level', 'Mid-Senior', 'Senior', 'Lead'],
    'experienceLevel'
  );
  const description = requireNonEmptyString(body.description, 'Description', 10, 5000);
  const deadline = requireNonEmptyString(body.deadline || '2027-02-15', 'Deadline', 4, 30);

  const salaryMin = Math.max(0, Number(body.salaryMin) || 0);
  const salaryMax = Math.max(salaryMin, Number(body.salaryMax) || salaryMin);

  const job = await Job.create({
    title,
    companyId: req.user.companyId,
    postedBy: req.user._id,
    category,
    type,
    workMode,
    location,
    salaryMin,
    salaryMax,
    currency: String(body.currency || 'GBP').trim().slice(0, 10),
    experienceLevel,
    requiredSkills: sanitizeStringArray(body.requiredSkills, 30, 60),
    deadline,
    postedAt: new Date().toISOString().slice(0, 10),
    status: 'Pending Approval',
    featured: false,
    applicantsCount: 0,
    description,
    requirements: sanitizeStringArray(body.requirements, 25, 300),
  });

  const admins = await User.find({ role: 'admin', status: 'Active' }).select('_id');
  if (admins.length > 0) {
    await Notification.insertMany(
      admins.map((admin) => ({
        userId: admin._id,
        role: 'admin',
        type: 'moderation',
        title: 'New Job Awaiting Moderation',
        message: `"${job.title}" was submitted for review.`,
      }))
    );
  }

  res.status(201).json({ ok: true, job: job.toJSON() });
});

export const updateJob = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'jobId');
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new AppError('Job posting not found.', 404, 'NOT_FOUND');
  }

  const isOwner =
    req.user.companyId && job.companyId.toString() === req.user.companyId.toString();
  if (!isOwner) {
    throw new AppError('You can only edit job postings belonging to your company.', 403, 'FORBIDDEN');
  }

  const updates = req.body || {};
  if (typeof updates.title === 'string') job.title = requireNonEmptyString(updates.title, 'Job title', 3, 160);
  if (typeof updates.location === 'string') job.location = requireNonEmptyString(updates.location, 'Location', 2, 120);
  if (typeof updates.category === 'string') job.category = requireNonEmptyString(updates.category, 'Category', 2, 80);
  if (typeof updates.description === 'string') {
    job.description = requireNonEmptyString(updates.description, 'Description', 10, 5000);
  }
  if (typeof updates.deadline === 'string') job.deadline = requireNonEmptyString(updates.deadline, 'Deadline', 4, 30);
  if (updates.type) job.type = validateEnum(updates.type, ['Full-time', 'Part-time', 'Internship', 'Contract'], 'type');
  if (updates.workMode) job.workMode = validateEnum(updates.workMode, ['Remote', 'Hybrid', 'On-site'], 'workMode');
  if (updates.experienceLevel) {
    job.experienceLevel = validateEnum(
      updates.experienceLevel,
      ['Fresher', 'Junior', 'Mid-Level', 'Mid-Senior', 'Senior', 'Lead'],
      'experienceLevel'
    );
  }
  if (updates.salaryMin !== undefined) job.salaryMin = Math.max(0, Number(updates.salaryMin) || 0);
  if (updates.salaryMax !== undefined) job.salaryMax = Math.max(job.salaryMin, Number(updates.salaryMax) || 0);
  if (Array.isArray(updates.requiredSkills)) job.requiredSkills = sanitizeStringArray(updates.requiredSkills, 30, 60);
  if (Array.isArray(updates.requirements)) job.requirements = sanitizeStringArray(updates.requirements, 25, 300);

  // Employers may close or resubmit a closed role for approval, never self-approve Active
  if (updates.status !== undefined) {
    if (updates.status === 'Closed') {
      job.status = 'Closed';
    } else if (updates.status === 'Pending Approval') {
      job.status = 'Pending Approval';
    } else if (updates.status !== job.status) {
      throw new AppError(
        'Employers cannot self-approve jobs. Only administrators may mark a posting Active or Rejected.',
        403,
        'FORBIDDEN'
      );
    }
  }

  await job.save();
  res.json({ ok: true, job: job.toJSON() });
});
