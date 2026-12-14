import { Company } from '../models/Company.js';
import { Job } from '../models/Job.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { assertObjectId, requireNonEmptyString } from '../middleware/validate.js';

export const listCompanies = asyncHandler(async (_req, res) => {
  const companies = await Company.find().sort({ verified: -1, createdAt: 1 });
  res.json({ ok: true, companies: companies.map((c) => c.toJSON()) });
});

export const getCompanyById = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'companyId');
  const company = await Company.findById(req.params.id);
  if (!company) {
    throw new AppError('Company not found.', 404, 'NOT_FOUND');
  }
  const openJobs = await Job.find({ companyId: company._id, status: 'Active' }).sort({ createdAt: -1 });
  res.json({
    ok: true,
    company: company.toJSON(),
    openJobs: openJobs.map((j) => j.toJSON()),
  });
});

export const updateCompany = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'companyId');
  const company = await Company.findById(req.params.id);
  if (!company) {
    throw new AppError('Company not found.', 404, 'NOT_FOUND');
  }

  if (company.ownerId.toString() !== req.user._id.toString()) {
    throw new AppError('You do not own this company profile.', 403, 'FORBIDDEN');
  }

  const updates = req.body || {};
  if (typeof updates.name === 'string') {
    company.name = requireNonEmptyString(updates.name, 'Company name', 2, 140);
    const letters = company.name
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
    if (letters) company.initials = letters;
  }
  if (typeof updates.tagline === 'string') company.tagline = updates.tagline.trim().slice(0, 220);
  if (typeof updates.industry === 'string') company.industry = updates.industry.trim().slice(0, 100);
  if (typeof updates.location === 'string') company.location = updates.location.trim().slice(0, 120);
  if (typeof updates.companyNumber === 'string') {
    company.companyNumber = updates.companyNumber.trim().slice(0, 30);
  }
  if (typeof updates.size === 'string') company.size = updates.size.trim().slice(0, 60);
  if (typeof updates.founded === 'string') company.founded = updates.founded.trim().slice(0, 10);
  if (typeof updates.website === 'string') company.website = updates.website.trim().slice(0, 250);
  if (typeof updates.about === 'string') company.about = updates.about.trim().slice(0, 2500);

  await company.save();
  res.json({ ok: true, company: company.toJSON() });
});
