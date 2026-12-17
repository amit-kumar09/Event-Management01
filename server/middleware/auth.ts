import crypto from 'crypto';
import type {NextFunction, Request, Response} from 'express';
import jwt from 'jsonwebtoken';
import {db} from '../db.ts';

// Ephemeral fallback secret in memory if JWT_SECRET is not explicitly configured
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
export const AUTH_COOKIE_NAME = 'sk_auth_token';

export interface AuthPayload {
  userId: number;
  role: 'customer' | 'admin';
  email: string;
}

export interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    fullName: string;
    mobile: string;
    email: string;
    role: 'customer' | 'admin';
    address: string;
    profileImage: string;
    isActive: number;
  };
  authMethod?: 'cookie' | 'bearer';
}

export function signToken(payload: AuthPayload): string {
  return jwt.sign(payload, JWT_SECRET, {expiresIn: '7d'});
}

export function verifyToken(token: string): AuthPayload {
  return jwt.verify(token, JWT_SECRET) as AuthPayload;
}

export function setAuthCookie(res: Response, token: string) {
  const maxAge = 7 * 24 * 60 * 60;
  // Emit HttpOnly; Secure; SameSite=None; Partitioned for iframe compatibility
  const cookieParts = [
    `${AUTH_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    `Max-Age=${maxAge}`,
    'HttpOnly',
    'Secure',
    'SameSite=None',
    'Partitioned',
  ];
  res.setHeader('Set-Cookie', cookieParts.join('; '));
}

export function clearAuthCookie(res: Response) {
  const cookieParts = [
    `${AUTH_COOKIE_NAME}=`,
    'Path=/',
    'Max-Age=0',
    'HttpOnly',
    'Secure',
    'SameSite=None',
    'Partitioned',
  ];
  res.setHeader('Set-Cookie', cookieParts.join('; '));
}

export function verifyCsrfForCookies(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return next();
  }
  // If request relies on cookie auth (no Bearer header), validate Origin/Host or X-Requested-With
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return next();
  }
  const hasCookie = Boolean(req.cookies?.[AUTH_COOKIE_NAME]);
  if (!hasCookie) {
    return next();
  }
  const xRequestedWith = req.headers['x-requested-with'];
  if (xRequestedWith === 'XMLHttpRequest') {
    return next();
  }
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] || req.headers.host) as string | undefined;
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) {
        return next();
      }
    } catch {
      // fall through to reject
    }
  }
  return res.status(403).json({error: 'CSRF verification failed. Please reload the page.'});
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  let token: string | undefined;
  let method: 'cookie' | 'bearer' = 'cookie';

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
    method = 'bearer';
  } else if (req.cookies?.[AUTH_COOKIE_NAME]) {
    token = req.cookies[AUTH_COOKIE_NAME];
    method = 'cookie';
  }

  if (!token) {
    return res.status(401).json({error: 'Authentication required. Please sign in.'});
  }

  try {
    const decoded = verifyToken(token);
    const user = db
      .prepare('SELECT id, fullName, mobile, email, role, address, profileImage, isActive FROM users WHERE id = ?')
      .get(decoded.userId) as AuthenticatedRequest['user'] | undefined;

    if (!user) {
      return res.status(401).json({error: 'Account not found.'});
    }
    if (!user.isActive) {
      return res.status(403).json({error: 'Your account has been deactivated. Please contact S.K Tent House.'});
    }

    req.user = user;
    req.authMethod = method;
    next();
  } catch {
    return res.status(401).json({error: 'Session expired or invalid. Please sign in again.'});
  }
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({error: 'Administrator permission required.'});
  }
  next();
}
