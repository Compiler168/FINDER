import mongoose from 'mongoose';
import { applyStandardJsonTransform } from '../config/db.js';

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 160 },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: { type: String, required: true, trim: true, maxlength: 80 },
    type: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Internship', 'Contract'],
      required: true,
      default: 'Full-time',
    },
    workMode: {
      type: String,
      enum: ['Remote', 'Hybrid', 'On-site'],
      required: true,
      default: 'Hybrid',
    },
    location: { type: String, required: true, trim: true, maxlength: 120 },
    salaryMin: { type: Number, min: 0, default: 0 },
    salaryMax: { type: Number, min: 0, default: 0 },
    currency: { type: String, trim: true, default: 'GBP', maxlength: 10 },
    experienceLevel: {
      type: String,
      enum: ['Fresher', 'Junior', 'Mid-Level', 'Mid-Senior', 'Senior', 'Lead'],
      default: 'Mid-Level',
    },
    requiredSkills: { type: [String], default: [] },
    deadline: { type: String, required: true, trim: true },
    postedAt: {
      type: String,
      default: () => new Date().toISOString().slice(0, 10),
    },
    status: {
      type: String,
      enum: ['Pending Approval', 'Active', 'Closed', 'Rejected'],
      default: 'Pending Approval',
    },
    featured: { type: Boolean, default: false },
    applicantsCount: { type: Number, min: 0, default: 0 },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    requirements: { type: [String], default: [] },
  },
  { timestamps: true }
);

jobSchema.index({ status: 1, category: 1, workMode: 1 });
jobSchema.index({ companyId: 1, status: 1 });
jobSchema.index({ createdAt: -1 });
jobSchema.index({ title: 'text', description: 'text', location: 'text', requiredSkills: 'text' });

applyStandardJsonTransform(jobSchema);

export const Job = mongoose.model('Job', jobSchema);
