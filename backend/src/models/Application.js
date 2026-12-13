import mongoose from 'mongoose';
import { applyStandardJsonTransform } from '../config/db.js';

const applicationSchema = new mongoose.Schema(
  {
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    applicantId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: ['Pending', 'Shortlisted', 'Interview', 'Hired', 'Rejected'],
      default: 'Pending',
    },
    appliedAt: {
      type: String,
      default: () => new Date().toISOString().slice(0, 10),
    },
    updatedAtLabel: {
      type: String,
      default: () => new Date().toISOString().slice(0, 10),
    },
    coverNote: {
      type: String,
      trim: true,
      default: 'Submitted via Finder One-Click Apply with attached CV.',
      maxlength: 2500,
    },
    interviewNote: { type: String, trim: true, default: '', maxlength: 1000 },
  },
  { timestamps: true }
);

// Prevent duplicate applications for the same job by the same seeker
applicationSchema.index({ jobId: 1, applicantId: 1 }, { unique: true });
applicationSchema.index({ applicantId: 1, status: 1 });

applyStandardJsonTransform(applicationSchema);

// Alias updatedAtLabel -> updatedAt for clean frontend compatibility
const origTransform = applicationSchema.get('toJSON').transform;
applicationSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    const out = origTransform(doc, ret);
    out.updatedAt = out.updatedAtLabel || out.appliedAt;
    delete out.updatedAtLabel;
    return out;
  },
});

export const Application = mongoose.model('Application', applicationSchema);
