// src/routes/account.ts — lecture-aligned auth routes
import { Router, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { generateTokens } from '../auth.js';
import { accountRepository } from '../db/accountRepository.js';

const router = Router();

// POST /api/v1/account/register
router.post('/register', async (req: Request, res: Response) => {
  const { email, password, firstName, lastName } = req.body;

  if (!email || !password || !firstName || !lastName) {
    res.status(400).json({ messages: ['All fields are required'] });
    return;
  }

  // Fix #18: password minimum 8 characters (lecture rule)
  if (typeof password !== 'string' || password.length < 8) {
    res.status(400).json({ messages: ['Password must be at least 8 characters'] });
    return;
  }

  // Fix #2: 409 for duplicate email (lecture pattern)
  const existing = accountRepository.findByEmail(email);
  if (existing) {
    res.status(409).json({ message: 'Email already exists' });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = accountRepository.create({ email, passwordHash, firstName, lastName });

  // Fix #5: generateTokens returns { token, refreshToken }
  const tokens = generateTokens({ userId: user.id, email });
  accountRepository.storeRefreshToken(user.id, tokens.refreshToken);

  // Fix #1: 201 for creation (lecture rule)
  res.status(201).json(tokens);
});

// POST /api/v1/account/login  (also matches /api/v1/Account/Login — Express is case-insensitive)
router.post('/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;

  const user = accountRepository.findByEmail(email);
  if (!user) {
    res.status(401).json({ message: 'User/Password problem!' });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ message: 'User/Password problem!' });
    return;
  }

  const tokens = generateTokens({ userId: user.id, email: user.email });
  accountRepository.storeRefreshToken(user.id, tokens.refreshToken);

  // Return full JwtResponse: { token, refreshToken, firstName, lastName, email }
  res.json({
    ...tokens,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
  });
});

// POST /api/v1/account/refresh  AND  /api/v1/Account/RefreshToken
// Fix #4: only { refreshToken } in body, no expired JWT needed
const refreshHandler = (req: Request, res: Response) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    res.status(400).json({ message: 'Refresh token required' });
    return;
  }

  // Verify the refresh token exists in the database and is not expired
  const stored = accountRepository.findRefreshToken(refreshToken);
  if (!stored) {
    res.status(401).json({ message: 'Invalid or expired refresh token' });
    return;
  }

  // Delete the old refresh token (single use)
  accountRepository.deleteRefreshToken(refreshToken);

  // Issue a new pair
  const user = accountRepository.findById(stored.userId);
  if (!user) {
    res.status(401).json({ message: 'User not found' });
    return;
  }

  const tokens = generateTokens({ userId: user.id, email: user.email });
  accountRepository.storeRefreshToken(user.id, tokens.refreshToken);

  // Return full JwtResponse: { token, refreshToken, firstName, lastName, email }
  res.json({
    ...tokens,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
  });
};
router.post('/refresh', refreshHandler);
router.post('/RefreshToken', refreshHandler); // PascalCase alias used by Vue/React frontends

// POST /api/v1/account/logout — revoke the refresh token
// Fix #3: no auth required, returns 204 (lecture pattern)
router.post('/logout', (req: Request, res: Response) => {
  const { refreshToken } = req.body;
  if (refreshToken) {
    accountRepository.deleteRefreshToken(refreshToken);
  }
  res.status(204).send();
});

export default router;
