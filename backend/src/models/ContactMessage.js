import mongoose from 'mongoose';
import { applyStandardJsonTransform } from '../config/db.js';

const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 160 },
    subject: { type: String, trim: true, default: 'General Inquiry', maxlength: 180 },
    message: { type: String, required: true, trim: true, minlength: 5, maxlength: 2000 },
    status: { type: String, enum: ['New', 'Reviewed'], default: 'New' },
  },
  { timestamps: true }
);

applyStandardJsonTransform(contactMessageSchema);

export const ContactMessage = mongoose.model('ContactMessage', contactMessageSchema);
