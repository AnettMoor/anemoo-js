// src/auth.ts
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';

// process.env is populated by "dotenv/config" in index.ts (loaded before this module)
if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required');
}
const JWT_SECRET: string = process.env.JWT_SECRET;

interface TokenPayload {
  userId: string;
  email: string;
}

export function generateTokens(payload: TokenPayload) {
  const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = uuidv4(); // opaque string, not a JWT

  // Field named "token" to match frontend JwtResponse type (not "jwt")
  return { token: accessToken, refreshToken };
}

export function verifyAccessToken(token: string): TokenPayload {
  return jwt.verify(token, JWT_SECRET) as unknown as TokenPayload;
}
