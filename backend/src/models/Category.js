import mongoose from 'mongoose';
import { applyStandardJsonTransform } from '../config/db.js';

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true, maxlength: 80 },
    description: { type: String, trim: true, default: 'Specialized job category', maxlength: 240 },
    icon: { type: String, trim: true, default: 'Briefcase', maxlength: 40 },
  },
  { timestamps: true }
);

applyStandardJsonTransform(categorySchema);

export const Category = mongoose.model('Category', categorySchema);
