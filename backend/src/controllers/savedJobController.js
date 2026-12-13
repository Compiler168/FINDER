import { SavedJob } from '../models/SavedJob.js';
import { Job } from '../models/Job.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { assertObjectId } from '../middleware/validate.js';

export const getSavedJobs = asyncHandler(async (req, res) => {
  const saved = await SavedJob.find({ userId: req.user._id }).sort({ createdAt: -1 });
  res.json({
    ok: true,
    savedJobIds: saved.map((s) => s.jobId.toString()),
  });
});

export const toggleSavedJob = asyncHandler(async (req, res) => {
  assertObjectId(req.params.jobId, 'jobId');
  const job = await Job.findById(req.params.jobId);
  if (!job) {
    throw new AppError('Job posting not found.', 404, 'NOT_FOUND');
  }

  const existing = await SavedJob.findOne({ userId: req.user._id, jobId: job._id });
  let saved;
  if (existing) {
    await SavedJob.deleteOne({ _id: existing._id });
    saved = false;
  } else {
    await SavedJob.create({ userId: req.user._id, jobId: job._id });
    saved = true;
  }

  const all = await SavedJob.find({ userId: req.user._id }).sort({ createdAt: -1 });
  res.json({
    ok: true,
    saved,
    savedJobIds: all.map((s) => s.jobId.toString()),
  });
});
