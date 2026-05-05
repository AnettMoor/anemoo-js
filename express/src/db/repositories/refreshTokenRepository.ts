import { getPool } from '../database.js';
import type { RefreshTokenRow } from '../../types/index.js';

export async function createRefreshToken(rt: {
  id: string;
  userId: string;
  token: string;
  expiresAt: string;
}): Promise<void> {
  await getPool().query(
    `INSERT INTO refresh_tokens (id, "userId", token, "expiresAt")
     VALUES ($1, $2, $3, $4)`,
    [rt.id, rt.userId, rt.token, rt.expiresAt],
  );
}

export async function findRefreshToken(token: string): Promise<RefreshTokenRow | undefined> {
  const { rows } = await getPool().query(
    'SELECT * FROM refresh_tokens WHERE token = $1',
    [token],
  );
  return rows[0] as RefreshTokenRow | undefined;
}

export async function deleteRefreshToken(token: string): Promise<void> {
  await getPool().query('DELETE FROM refresh_tokens WHERE token = $1', [token]);
}

export async function deleteRefreshTokensByUserId(userId: string): Promise<void> {
  await getPool().query('DELETE FROM refresh_tokens WHERE "userId" = $1', [userId]);
}

/** Remove expired refresh tokens (housekeeping). */
export async function purgeExpiredTokens(): Promise<void> {
  await getPool().query('DELETE FROM refresh_tokens WHERE "expiresAt" < NOW()');
}
