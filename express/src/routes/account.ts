// src/routes/account.ts — lecture-aligned auth routes
import { Router, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db/database.js';
import { generateTokens } from '../auth.js';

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
  const db = getDb();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    res.status(409).json({ message: 'Email already exists' });
    return;
  }

  const id = uuidv4();
  const passwordHash = await bcrypt.hash(password, 12);

  db.prepare(`
    INSERT INTO users (id, email, password_hash, first_name, last_name)
    VALUES (?, ?, ?, ?, ?)
  `).run(id, email, passwordHash, firstName, lastName);

  // Fix #5: generateTokens returns { token, refreshToken }
  const tokens = generateTokens({ userId: id, email });
  storeRefreshToken(id, tokens.refreshToken);

  // Fix #1: 201 for creation (lecture rule)
  res.status(201).json(tokens);
});

// POST /api/v1/account/login  (also matches /api/v1/Account/Login — Express is case-insensitive)
router.post('/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;

  const db = getDb();
  const user: any = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) {
    res.status(401).json({ message: 'User/Password problem!' });
    return;
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    res.status(401).json({ message: 'User/Password problem!' });
    return;
  }

  const tokens = generateTokens({ userId: user.id, email: user.email });
  storeRefreshToken(user.id, tokens.refreshToken);

  // Return full JwtResponse: { token, refreshToken, firstName, lastName, email }
  res.json({
    ...tokens,
    firstName: user.first_name,
    lastName: user.last_name,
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

  const db = getDb();

  // Verify the refresh token exists in the database and is not expired
  const stored: any = db
    .prepare("SELECT * FROM refresh_tokens WHERE token = ? AND expires_at > datetime('now')")
    .get(refreshToken);

  if (!stored) {
    res.status(401).json({ message: 'Invalid or expired refresh token' });
    return;
  }

  // Delete the old refresh token (single use)
  db.prepare('DELETE FROM refresh_tokens WHERE token = ?').run(refreshToken);

  // Issue a new pair
  const user: any = db.prepare('SELECT id, email, first_name, last_name FROM users WHERE id = ?').get(stored.user_id);
  const tokens = generateTokens({ userId: user.id, email: user.email });
  storeRefreshToken(user.id, tokens.refreshToken);

  // Return full JwtResponse: { token, refreshToken, firstName, lastName, email }
  res.json({
    ...tokens,
    firstName: user.first_name,
    lastName: user.last_name,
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
    getDb().prepare('DELETE FROM refresh_tokens WHERE token = ?').run(refreshToken);
  }
  res.status(204).send();
});

function storeRefreshToken(userId: string, token: string): void {
  const id = uuidv4();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  getDb().prepare(`
    INSERT INTO refresh_tokens (id, user_id, token, expires_at) VALUES (?, ?, ?, ?)
  `).run(id, userId, token, expiresAt);
}

export default router;
