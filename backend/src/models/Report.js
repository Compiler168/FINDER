import mongoose from 'mongoose';
import { applyStandardJsonTransform } from '../config/db.js';

const reportSchema = new mongoose.Schema(
  {
    targetType: { type: String, enum: ['Job', 'Job Post', 'Company', 'User', 'User Account'], required: true },
    targetId: { type: String, required: true, trim: true },
    targetTitle: { type: String, required: true, trim: true, maxlength: 180 },
    reportedBy: { type: String, trim: true, default: 'Anonymous Visitor', maxlength: 120 },
    reporterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reason: { type: String, required: true, trim: true, minlength: 5, maxlength: 1000 },
    severity: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
    status: { type: String, enum: ['Open', 'Resolved', 'Dismissed'], default: 'Open' },
    createdAtLabel: {
      type: String,
      default: () => new Date().toISOString().slice(0, 10),
    },
  },
  { timestamps: true }
);

reportSchema.index({ status: 1, createdAt: -1 });

applyStandardJsonTransform(reportSchema);

const origTransform = reportSchema.get('toJSON').transform;
reportSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    const out = origTransform(doc, ret);
    out.createdAt = out.createdAtLabel || (out.createdAt ? String(out.createdAt).slice(0, 10) : '');
    delete out.createdAtLabel;
    return out;
  },
});

export const Report = mongoose.model('Report', reportSchema);
