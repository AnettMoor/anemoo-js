import type { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../auth/jwt.js';

/**
 * Middleware: require a valid JWT Bearer token on the request.
 *
 * On success, sets `req.userId` and `req.jwtPayload`.
 * On failure, responds with 401.
 */
export function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ messages: ['Missing or invalid Authorization header.'] });
    return;
  }

  const token = header.slice(7); // strip "Bearer "
  const payload = verifyAccessToken(token);

  if (!payload) {
    res.status(401).json({ messages: ['Token is invalid or expired.'] });
    return;
  }

  req.userId = payload.userId;
  req.jwtPayload = payload;
  next();
}
