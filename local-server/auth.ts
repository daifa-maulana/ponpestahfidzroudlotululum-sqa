import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';

export interface JwtPayload {
  id: string;
  email: string;
  role: 'superadmin' | 'admin' | 'pengurus' | 'pengajar' | 'wali';
  unit: 'all' | 'putra' | 'putri';
  full_name: string;
  iat?: number;
  exp?: number;
}

const JWT_EXPIRY_SECONDS = 7 * 24 * 60 * 60;

function getJwtSecret(): string {
  return process.env.JWT_SECRET || 'tahfidzru-sqa-local-dev-secret-only';
}

function b64uEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function b64uDecode(input: string): string {
  const padLen = (4 - (input.length % 4)) % 4;
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat(padLen);
  return Buffer.from(padded, 'base64').toString('utf8');
}

/**
 * Sign an HS256 JWT token matching backend/config.php jwtSign().
 */
export function jwtSign(payload: Omit<JwtPayload, 'iat' | 'exp'>, expiresInSeconds = JWT_EXPIRY_SECONDS): string {
  const header = b64uEncode(JSON.stringify({ typ: 'JWT', alg: 'HS256' }));
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: JwtPayload = {
    ...payload,
    iat: now,
    exp: now + expiresInSeconds,
  };
  const body = b64uEncode(JSON.stringify(fullPayload));
  const sig = b64uEncode(
    crypto.createHmac('sha256', getJwtSecret()).update(`${header}.${body}`).digest()
  );
  return `${header}.${body}.${sig}`;
}

/**
 * Verify an HS256 JWT token strictly (without hardcoded mock token backdoors).
 */
export function jwtVerify(token: string): JwtPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [header, body, sig] = parts;
  const expected = b64uEncode(
    crypto.createHmac('sha256', getJwtSecret()).update(`${header}.${body}`).digest()
  );

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(b64uDecode(body)) as JwtPayload;
    if (!decoded || typeof decoded !== 'object') return null;
    if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return decoded;
  } catch {
    return null;
  }
}

export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
}

/**
 * Express middleware enforcing a valid Bearer JWT.
 */
export function authRequired(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    res.status(401).json({ error: 'Token tidak ditemukan' });
    return;
  }
  const payload = jwtVerify(match[1]);
  if (!payload) {
    res.status(401).json({ error: 'Token tidak valid atau kedaluwarsa' });
    return;
  }
  req.user = payload;
  next();
}

/**
 * Express middleware enforcing allowed roles (superadmin implicitly passes).
 */
export function roleRequired(...roles: string[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    authRequired(req, res, () => {
      const user = req.user!;
      if (user.role === 'superadmin' || roles.includes(user.role)) {
        next();
        return;
      }
      res.status(403).json({ error: 'Akses ditolak' });
    });
  };
}
