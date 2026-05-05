import jwt, { type SignOptions } from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import type { JwtPayload } from '../types/index.js';

function getSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is not set');
  return secret;
}

/**
 * Sign a new JWT access token.
 * Default expiry: 15 minutes (configurable via JWT_EXPIRES_IN).
 */
export function signAccessToken(payload: JwtPayload): string {
  const expiresIn = process.env.JWT_EXPIRES_IN ?? '15m';
  const options: SignOptions = { expiresIn: expiresIn as unknown as SignOptions['expiresIn'] };
  return jwt.sign(payload as object, getSecret(), options);
}

/**
 * Verify and decode a JWT access token.
 * Returns the payload on success, or null if invalid/expired.
 */
export function verifyAccessToken(token: string): JwtPayload | null {
  try {
    const decoded = jwt.verify(token, getSecret()) as JwtPayload & jwt.JwtPayload;
    return {
      userId: decoded.userId,
      email: decoded.email,
      firstName: decoded.firstName,
      lastName: decoded.lastName,
    };
  } catch {
    return null;
  }
}

/**
 * Decode a JWT without verifying its signature (for refresh flow where
 * the access token may be expired but we still need the userId).
 */
export function decodeTokenUnsafe(token: string): JwtPayload | null {
  try {
    const decoded = jwt.decode(token) as JwtPayload | null;
    return decoded;
  } catch {
    return null;
  }
}

/** Generate a random opaque refresh token string. */
export function generateRefreshToken(): string {
  return uuidv4();
}

/** Calculate refresh token expiry date. */
export function getRefreshTokenExpiry(): string {
  const days = parseInt(process.env.REFRESH_TOKEN_EXPIRES_IN_DAYS ?? '7', 10);
  const expiry = new Date();
  expiry.setDate(expiry.getDate() + days);
  return expiry.toISOString();
}
