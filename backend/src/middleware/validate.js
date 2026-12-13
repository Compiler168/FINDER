import mongoose from 'mongoose';
import { AppError } from './errorHandler.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function assertObjectId(id, label = 'ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${label} format.`, 400, 'INVALID_ID');
  }
}

export function requireNonEmptyString(value, fieldName, minLen = 1, maxLen = 500) {
  if (typeof value !== 'string') {
    throw new AppError(`${fieldName} must be a text string.`, 400, 'VALIDATION_ERROR');
  }
  const trimmed = value.trim();
  if (trimmed.length < minLen) {
    throw new AppError(`${fieldName} must be at least ${minLen} character(s).`, 400, 'VALIDATION_ERROR');
  }
  if (trimmed.length > maxLen) {
    throw new AppError(`${fieldName} must be at most ${maxLen} characters.`, 400, 'VALIDATION_ERROR');
  }
  return trimmed;
}

export function validateEmail(value) {
  const email = requireNonEmptyString(value, 'Email', 5, 160).toLowerCase();
  if (!EMAIL_RE.test(email)) {
    throw new AppError('Please provide a valid email address.', 400, 'VALIDATION_ERROR');
  }
  return email;
}

export function validateEnum(value, allowed, fieldName) {
  if (!allowed.includes(value)) {
    throw new AppError(
      `Invalid ${fieldName}. Allowed values: ${allowed.join(', ')}.`,
      400,
      'VALIDATION_ERROR'
    );
  }
  return value;
}

export function sanitizeStringArray(arr, maxItems = 40, maxItemLen = 120) {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((item) => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, maxItems)
    .map((item) => item.slice(0, maxItemLen));
}
