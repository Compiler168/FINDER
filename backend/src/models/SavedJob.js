import mongoose from 'mongoose';
import { applyStandardJsonTransform } from '../config/db.js';

const savedJobSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  },
  { timestamps: true }
);

savedJobSchema.index({ userId: 1, jobId: 1 }, { unique: true });

applyStandardJsonTransform(savedJobSchema);

export const SavedJob = mongoose.model('SavedJob', savedJobSchema);
