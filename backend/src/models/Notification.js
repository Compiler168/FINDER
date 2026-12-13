import mongoose from 'mongoose';
import { applyStandardJsonTransform } from '../config/db.js';

const notificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['seeker', 'employer', 'admin'], required: true },
    type: {
      type: String,
      enum: ['shortlist', 'interview', 'match', 'job_alert', 'applicant', 'moderation', 'report', 'info'],
      default: 'info',
    },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    message: { type: String, required: true, trim: true, maxlength: 500 },
    read: { type: Boolean, default: false },
    time: { type: String, default: 'Just now', maxlength: 40 },
  },
  { timestamps: true }
);

notificationSchema.index({ userId: 1, read: 1, createdAt: -1 });
notificationSchema.index({ role: 1, createdAt: -1 });

applyStandardJsonTransform(notificationSchema);

export const Notification = mongoose.model('Notification', notificationSchema);
