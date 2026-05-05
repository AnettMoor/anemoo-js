import rateLimit from 'express-rate-limit';

/**
 * Rate limiter for auth endpoints (Register, Login, RefreshToken).
 * Allows 15 requests per IP per 15-minute window.
 */
export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { messages: ['Too many requests. Please try again later.'] },
});
