import { Application } from '../models/Application.js';
import { Job } from '../models/Job.js';
import { Company } from '../models/Company.js';
import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { assertObjectId, validateEnum } from '../middleware/validate.js';

export const getMyApplications = asyncHandler(async (req, res) => {
  const apps = await Application.find({ applicantId: req.user._id }).sort({ createdAt: -1 });
  res.json({ ok: true, applications: apps.map((a) => a.toJSON()) });
});

export const getEmployerApplications = asyncHandler(async (req, res) => {
  if (!req.user.companyId) {
    return res.json({ ok: true, applications: [], candidates: [] });
  }
  const companyJobs = await Job.find({ companyId: req.user.companyId }).select('_id');
  const jobIds = companyJobs.map((j) => j._id);

  const apps = await Application.find({ jobId: { $in: jobIds } }).sort({ createdAt: -1 });
  const applicantIds = [...new Set(apps.map((a) => a.applicantId.toString()))];
  const candidates = await User.find({ _id: { $in: applicantIds } });

  res.json({
    ok: true,
    applications: apps.map((a) => a.toJSON()),
    candidates: candidates.map((u) => u.toJSON()),
  });
});

export const applyToJob = asyncHandler(async (req, res) => {
  const { jobId, coverNote } = req.body || {};
  assertObjectId(jobId, 'jobId');

  const job = await Job.findById(jobId);
  if (!job || job.status !== 'Active') {
    throw new AppError('This job posting is not accepting applications.', 400, 'JOB_UNAVAILABLE');
  }

  const existing = await Application.findOne({ jobId: job._id, applicantId: req.user._id });
  if (existing) {
    throw new AppError('You have already applied to this position.', 409, 'DUPLICATE_APPLICATION');
  }

  const today = new Date().toISOString().slice(0, 10);
  const application = await Application.create({
    jobId: job._id,
    applicantId: req.user._id,
    status: 'Pending',
    appliedAt: today,
    updatedAtLabel: today,
    coverNote:
      typeof coverNote === 'string' && coverNote.trim()
        ? coverNote.trim().slice(0, 2500)
        : 'Submitted via Finder One-Click Apply with attached CV.',
  });

  await Job.updateOne({ _id: job._id }, { $inc: { applicantsCount: 1 } });

  const company = await Company.findById(job.companyId);
  if (company?.ownerId) {
    await Notification.create({
      userId: company.ownerId,
      role: 'employer',
      type: 'applicant',
      title: `New Applicant for ${job.title}`,
      message: `${req.user.name} submitted an application.`,
    });
  }

  res.status(201).json({
    ok: true,
    application: application.toJSON(),
  });
});

export const updateApplicationStatus = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'applicationId');
  const { status, interviewNote } = req.body || {};
  const validStatus = validateEnum(
    status,
    ['Pending', 'Shortlisted', 'Interview', 'Hired', 'Rejected'],
    'status'
  );

  const appDoc = await Application.findById(req.params.id);
  if (!appDoc) {
    throw new AppError('Application not found.', 404, 'NOT_FOUND');
  }

  const job = await Job.findById(appDoc.jobId);
  if (!job) {
    throw new AppError('Associated job posting not found.', 404, 'NOT_FOUND');
  }

  const isOwnerEmployer =
    req.user.role === 'employer' &&
    req.user.companyId &&
    job.companyId.toString() === req.user.companyId.toString();

  if (req.user.role !== 'admin' && !isOwnerEmployer) {
    throw new AppError('You do not have permission to update this application.', 403, 'FORBIDDEN');
  }

  appDoc.status = validStatus;
  appDoc.updatedAtLabel = new Date().toISOString().slice(0, 10);
  if (typeof interviewNote === 'string') {
    appDoc.interviewNote = interviewNote.trim().slice(0, 1000);
  }
  await appDoc.save();

  const company = await Company.findById(job.companyId);
  await Notification.create({
    userId: appDoc.applicantId,
    role: 'seeker',
    type: validStatus === 'Shortlisted' ? 'shortlist' : 'interview',
    title: `Application ${validStatus} — ${company?.name || 'Employer'}`,
    message: `Your application for "${job.title}" is now marked as ${validStatus}.`,
  });

  res.json({ ok: true, application: appDoc.toJSON() });
});

export const withdrawApplication = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'applicationId');
  const appDoc = await Application.findById(req.params.id);
  if (!appDoc) {
    throw new AppError('Application not found.', 404, 'NOT_FOUND');
  }

  if (appDoc.applicantId.toString() !== req.user._id.toString()) {
    throw new AppError('You can only withdraw your own applications.', 403, 'FORBIDDEN');
  }

  await Application.deleteOne({ _id: appDoc._id });
  await Job.updateOne(
    { _id: appDoc.jobId, applicantsCount: { $gt: 0 } },
    { $inc: { applicantsCount: -1 } }
  );

  res.json({ ok: true, message: 'Application withdrawn.' });
});
