import { getDb, saveDb } from '../database.js';
import type { RefreshTokenRow } from '../../types/index.js';

export function createRefreshToken(rt: {
  id: string;
  userId: string;
  token: string;
  expiresAt: string;
}): void {
  const db = getDb();
  db.run(
    `INSERT INTO refresh_tokens (id, userId, token, expiresAt)
     VALUES (?, ?, ?, ?)`,
    [rt.id, rt.userId, rt.token, rt.expiresAt],
  );
  saveDb();
}

export function findRefreshToken(token: string): RefreshTokenRow | undefined {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM refresh_tokens WHERE token = ?');
  stmt.bind([token]);
  if (stmt.step()) {
    const row = stmt.getAsObject() as unknown as RefreshTokenRow;
    stmt.free();
    return row;
  }
  stmt.free();
  return undefined;
}

export function deleteRefreshToken(token: string): void {
  const db = getDb();
  db.run('DELETE FROM refresh_tokens WHERE token = ?', [token]);
  saveDb();
}

export function deleteRefreshTokensByUserId(userId: string): void {
  const db = getDb();
  db.run('DELETE FROM refresh_tokens WHERE userId = ?', [userId]);
  saveDb();
}

/** Remove expired refresh tokens (housekeeping). */
export function purgeExpiredTokens(): void {
  const db = getDb();
  db.run("DELETE FROM refresh_tokens WHERE expiresAt < datetime('now')");
  saveDb();
}
