import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { RevokedToken } from '../models/RevokedToken.js';
import { AppError } from './errorHandler.js';

export function signAuthToken(user) {
  const jti = crypto.randomUUID();
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      tv: user.tokenVersion || 0,
      jti,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

function extractBearerToken(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}

async function resolveAuthenticatedUser(token) {
  const decoded = jwt.verify(token, env.jwtSecret);
  if (decoded.jti) {
    const revoked = await RevokedToken.exists({ jti: decoded.jti });
    if (revoked) {
      throw new AppError('Session has been signed out. Please sign in again.', 401, 'TOKEN_REVOKED');
    }
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new AppError('Authenticated account no longer exists.', 401, 'UNAUTHORIZED');
  }
  if ((user.tokenVersion || 0) !== (decoded.tv || 0)) {
    throw new AppError('Session expired due to security update. Please sign in again.', 401, 'TOKEN_EXPIRED');
  }
  if (user.status === 'Suspended') {
    throw new AppError('This account has been suspended by an administrator.', 403, 'ACCOUNT_SUSPENDED');
  }

  return { user, decoded };
}

export async function authenticate(req, _res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
    }
    const { user, decoded } = await resolveAuthenticatedUser(token);
    req.user = user;
    req.auth = decoded;
    next();
  } catch (err) {
    next(err);
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) return next();
    const { user, decoded } = await resolveAuthenticatedUser(token);
    req.user = user;
    req.auth = decoded;
    next();
  } catch {
    // Public endpoints fall back to guest if stale/expired token is supplied
    next();
  }
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401, 'UNAUTHORIZED'));
    }
    if (!roles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action.', 403, 'FORBIDDEN'));
    }
    next();
  };
}
