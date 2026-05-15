// src/middleware/authenticate.ts
import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../auth.js';

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: { userId: string; email: string };
    }
  }
}
//AUTHENTICATE MIDDLEWARE
export function authenticate(req: Request, res: Response, next: NextFunction): void {
  //1. extract header
  const header = req.headers.authorization;

  //2. check format
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Authorization header required' });
    return;
  }

  //3. Remove "Bearer" - get raw jwt string
  const token = header.slice(7);
  try {
    //4. Verify token and extract payload
    const payload = verifyAccessToken(token);
    //5. Attach user info to request
    req.user = { userId: payload.userId, email: payload.email };
    //6. Call next to proceed to route handler
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
}
