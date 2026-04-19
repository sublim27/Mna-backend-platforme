import { randomBytes } from 'crypto';
import type { Request, Response } from 'express';

export const CSRF_COOKIE_NAME = 'XSRF-TOKEN';
const CSRF_TTL_SECONDS = 60 * 60 * 24; // 24h

const UNSAFE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

type CookieMap = Record<string, string>;

function appendSetCookie(res: Response, cookie: string) {
  const previous = res.getHeader('Set-Cookie');
  if (!previous) {
    res.setHeader('Set-Cookie', [cookie]);
    return;
  }
  if (Array.isArray(previous)) {
    res.setHeader('Set-Cookie', [...previous, cookie]);
    return;
  }
  res.setHeader('Set-Cookie', [String(previous), cookie]);
}

export function parseCookies(cookieHeader?: string): CookieMap {
  if (!cookieHeader) return {};
  return cookieHeader
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
    .reduce<CookieMap>((acc, pair) => {
      const index = pair.indexOf('=');
      if (index <= 0) return acc;
      const key = pair.slice(0, index).trim();
      const value = decodeURIComponent(pair.slice(index + 1).trim());
      if (key) acc[key] = value;
      return acc;
    }, {});
}

export function issueCsrfCookie(res: Response, token: string) {
  const isProduction = process.env.NODE_ENV === 'production';
  const parts = [
    `${CSRF_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    `Max-Age=${CSRF_TTL_SECONDS}`,
    `SameSite=${isProduction ? 'None' : 'Lax'}`,
  ];
  if (isProduction) {
    parts.push('Secure');
  }
  appendSetCookie(res, parts.join('; '));
}

export function getOrCreateCsrfToken(req: Request, res: Response) {
  const cookies = parseCookies(req.headers.cookie);
  const existing = cookies[CSRF_COOKIE_NAME];
  if (existing) return existing;
  const generated = randomBytes(24).toString('hex');
  issueCsrfCookie(res, generated);
  return generated;
}

export function requiresCsrfValidation(req: Request) {
  if (!req.path.startsWith('/api')) return false;
  if (req.path.startsWith('/api/auth')) return false;
  return UNSAFE_METHODS.has(req.method.toUpperCase());
}

