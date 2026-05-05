import jwt, { type SignOptions } from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import type { JwtPayload } from '../types/index.js';

// Fix #19: JWT_SECRET check at module level (lecture pattern)
if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required');
}
const JWT_SECRET: string = process.env.JWT_SECRET;

interface TokenPayload {
  userId: string;
  email: string;
}

// Fix #5: generateTokens returns { jwt, refreshToken } per lecture
export function generateTokens(payload: TokenPayload) {
  const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '15m' } as SignOptions);
  const refreshToken = uuidv4(); // opaque string, not a JWT

  return { jwt: accessToken, refreshToken };
}

export function verifyAccessToken(token: string): JwtPayload {
  return jwt.verify(token, JWT_SECRET) as unknown as JwtPayload;
}
