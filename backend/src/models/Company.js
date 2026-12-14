import mongoose from 'mongoose';
import { applyStandardJsonTransform } from '../config/db.js';

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 140 },
    tagline: { type: String, trim: true, default: '', maxlength: 220 },
    industry: { type: String, trim: true, default: 'Technology', maxlength: 100 },
    location: { type: String, trim: true, default: 'United Kingdom', maxlength: 120 },
    companyNumber: { type: String, trim: true, default: '', maxlength: 30 },
    size: { type: String, trim: true, default: '10–50 employees', maxlength: 60 },
    founded: { type: String, trim: true, default: '2026', maxlength: 10 },
    website: { type: String, trim: true, default: '', maxlength: 250 },
    verified: { type: Boolean, default: false },
    accent: { type: String, trim: true, default: '#0D9488', maxlength: 20 },
    initials: { type: String, trim: true, default: 'CO', maxlength: 4 },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    about: { type: String, trim: true, default: '', maxlength: 2500 },
  },
  { timestamps: true }
);

companySchema.index({ ownerId: 1 });
companySchema.index({ verified: 1, name: 1 });

applyStandardJsonTransform(companySchema);

export const Company = mongoose.model('Company', companySchema);
