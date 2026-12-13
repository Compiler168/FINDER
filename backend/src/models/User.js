import mongoose from 'mongoose';
import { applyStandardJsonTransform } from '../config/db.js';

const educationSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    degree: { type: String, required: true, trim: true, maxlength: 140 },
    institution: { type: String, required: true, trim: true, maxlength: 160 },
    period: { type: String, trim: true, default: '', maxlength: 60 },
    grade: { type: String, trim: true, default: '', maxlength: 60 },
  },
  { _id: false }
);

const experienceSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    company: { type: String, required: true, trim: true, maxlength: 140 },
    period: { type: String, trim: true, default: '', maxlength: 60 },
    description: { type: String, trim: true, default: '', maxlength: 1500 },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true, trim: true, maxlength: 140 },
    tech: { type: String, trim: true, default: '', maxlength: 200 },
    description: { type: String, trim: true, default: '', maxlength: 1500 },
  },
  { _id: false }
);

const cvFileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 200 },
    size: { type: String, trim: true, default: '', maxlength: 40 },
    uploadedAt: { type: String, trim: true, default: '', maxlength: 40 },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 160,
    },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ['seeker', 'employer', 'admin'],
      required: true,
      default: 'seeker',
    },
    status: {
      type: String,
      enum: ['Active', 'Suspended'],
      default: 'Active',
    },
    joinedAt: {
      type: String,
      default: () => new Date().toISOString().slice(0, 10),
    },
    avatarInitials: { type: String, trim: true, default: 'US', maxlength: 4 },
    headline: { type: String, trim: true, default: '', maxlength: 160 },
    location: { type: String, trim: true, default: '', maxlength: 120 },
    phone: { type: String, trim: true, default: '', maxlength: 40 },
    bio: { type: String, trim: true, default: '', maxlength: 2000 },
    skills: { type: [String], default: [] },
    education: { type: [educationSchema], default: [] },
    experience: { type: [experienceSchema], default: [] },
    projects: { type: [projectSchema], default: [] },
    cvFile: { type: cvFileSchema, default: null },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', default: null },
    tokenVersion: { type: Number, default: 0 },
    resetTokenHash: { type: String, default: null, select: false },
    resetTokenExpiresAt: { type: Date, default: null, select: false },
  },
  { timestamps: true }
);

userSchema.index({ role: 1, status: 1 });
userSchema.index({ companyId: 1 });

applyStandardJsonTransform(userSchema, [
  'passwordHash',
  'resetTokenHash',
  'resetTokenExpiresAt',
  'tokenVersion',
]);

export const User = mongoose.model('User', userSchema);
