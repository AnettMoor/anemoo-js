import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { hashPassword, verifyPassword } from '../auth/password.js';
import {
  signAccessToken,
  generateRefreshToken,
  getRefreshTokenExpiry,
  verifyExpiredToken,
} from '../auth/jwt.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { authRateLimit } from '../middleware/rateLimit.js';
import * as userRepo from '../db/repositories/userRepository.js';
import * as rtRepo from '../db/repositories/refreshTokenRepository.js';

const router = Router();

// Apply rate limiting to all auth endpoints
router.use(authRateLimit);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ------------------------------------------------------------------ Register
router.post(
  '/Register',
  validateBody([
    { field: 'email', required: true, type: 'string' },
    { field: 'password', required: true, type: 'string' },
    { field: 'firstName', required: true, type: 'string' },
    { field: 'lastName', required: true, type: 'string' },
  ]),
  async (req, res) => {
    const { email, password, firstName, lastName } = req.body as {
      email: string;
      password: string;
      firstName: string;
      lastName: string;
    };

    // Email format validation
    if (!EMAIL_RE.test(email)) {
      res.status(400).json({ messages: ['Invalid email format.'] });
      return;
    }

    // Password validation: minimum 6 characters, at least one uppercase,
    // one lowercase, one digit, one special character
    if (password.length < 6) {
      res.status(400).json({
        messages: ['Password must be at least 6 characters long.'],
      });
      return;
    }

    if (!/[A-Z]/.test(password)) {
      res.status(400).json({
        messages: ['Password must contain at least one uppercase letter.'],
      });
      return;
    }

    if (!/[a-z]/.test(password)) {
      res.status(400).json({
        messages: ['Password must contain at least one lowercase letter.'],
      });
      return;
    }

    if (!/[0-9]/.test(password)) {
      res.status(400).json({
        messages: ['Password must contain at least one digit.'],
      });
      return;
    }

    if (!/[^A-Za-z0-9]/.test(password)) {
      res.status(400).json({
        messages: ['Password must contain at least one special character.'],
      });
      return;
    }

    // Check if email already taken
    const existing = await userRepo.findUserByEmail(email);
    if (existing) {
      res.status(400).json({ messages: ['Email already registered.'] });
      return;
    }

    const passwordHash = await hashPassword(password);
    const userId = uuidv4();
    await userRepo.createUser({
      id: userId,
      email,
      passwordHash,
      firstName,
      lastName,
    });

    // Issue tokens immediately so the client is logged in after registration
    const accessToken = signAccessToken({
      userId,
      email,
      firstName,
      lastName,
    });

    const refreshToken = generateRefreshToken();
    await rtRepo.createRefreshToken({
      id: uuidv4(),
      userId,
      token: refreshToken,
      expiresAt: getRefreshTokenExpiry(),
    });

    res.status(200).json({
      token: accessToken,
      refreshToken,
      firstName,
      lastName,
    });
  },
);

// ------------------------------------------------------------------ Login
router.post(
  '/Login',
  validateBody([
    { field: 'email', required: true, type: 'string' },
    { field: 'password', required: true, type: 'string' },
  ]),
  async (req, res) => {
    const { email, password } = req.body as {
      email: string;
      password: string;
    };

    const user = await userRepo.findUserByEmail(email);
    if (!user) {
      res.status(401).json({ messages: ['User/Password problem!'] });
      return;
    }

    const passwordOk = await verifyPassword(password, user.passwordHash);
    if (!passwordOk) {
      res.status(401).json({ messages: ['User/Password problem!'] });
      return;
    }

    // Issue tokens
    const accessToken = signAccessToken({
      userId: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
    });

    const refreshToken = generateRefreshToken();
    await rtRepo.createRefreshToken({
      id: uuidv4(),
      userId: user.id,
      token: refreshToken,
      expiresAt: getRefreshTokenExpiry(),
    });

    res.status(200).json({
      token: accessToken,
      refreshToken,
      firstName: user.firstName,
      lastName: user.lastName,
    });
  },
);

// ------------------------------------------------------------------ RefreshToken
router.post(
  '/RefreshToken',
  validateBody([
    { field: 'jwt', required: true, type: 'string' },
    { field: 'refreshToken', required: true, type: 'string' },
  ]),
  async (req, res) => {
    const { jwt: expiredJwt, refreshToken } = req.body as {
      jwt: string;
      refreshToken: string;
    };

    // Decode (don't verify) the expired JWT to get userId
    const payload = verifyExpiredToken(expiredJwt);
    if (!payload || !payload.userId) {
      res.status(401).json({ messages: ['Invalid token.'] });
      return;
    }

    // Look up refresh token in DB
    const storedRt = await rtRepo.findRefreshToken(refreshToken);
    if (!storedRt || storedRt.userId !== payload.userId) {
      res.status(401).json({ messages: ['Invalid refresh token.'] });
      return;
    }

    // Check expiry
    if (new Date(storedRt.expiresAt) < new Date()) {
      await rtRepo.deleteRefreshToken(refreshToken);
      res.status(401).json({ messages: ['Refresh token expired.'] });
      return;
    }

    // Delete old refresh token
    await rtRepo.deleteRefreshToken(refreshToken);

    // Re-read user to get latest name etc.
    const user = await userRepo.findUserById(payload.userId);
    if (!user) {
      res.status(401).json({ messages: ['User not found.'] });
      return;
    }

    // Issue new tokens
    const newAccessToken = signAccessToken({
      userId: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
    });

    const newRefreshToken = generateRefreshToken();
    await rtRepo.createRefreshToken({
      id: uuidv4(),
      userId: user.id,
      token: newRefreshToken,
      expiresAt: getRefreshTokenExpiry(),
    });

    res.status(200).json({
      token: newAccessToken,
      refreshToken: newRefreshToken,
      firstName: user.firstName,
      lastName: user.lastName,
    });
  },
);

// ------------------------------------------------------------------ Logout
router.post('/Logout', requireAuth, async (req, res) => {
  const { refreshToken } = req.body as { refreshToken?: string };

  if (refreshToken) {
    await rtRepo.deleteRefreshToken(refreshToken);
  }

  res.status(200).json({ messages: ['Logged out successfully.'] });
});

export default router;
