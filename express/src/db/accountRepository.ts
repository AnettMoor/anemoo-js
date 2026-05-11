// src/db/accountRepository.ts — repository pattern for user & refresh-token CRUD
import { v4 as uuidv4 } from 'uuid';
import { getDb } from './database.js';
import { IUser } from '../types/index.js';

function mapUserRow(row: any): IUser {
  return {
    id: row.id,
    email: row.email,
    passwordHash: row.password_hash,
    firstName: row.first_name,
    lastName: row.last_name,
    createdAt: row.created_at,
  };
}

export class AccountRepository {
  findByEmail(email: string): IUser | null {
    const row = getDb()
      .prepare('SELECT * FROM users WHERE email = ?')
      .get(email);
    return row ? mapUserRow(row) : null;
  }

  findById(id: string): IUser | null {
    const row = getDb()
      .prepare('SELECT * FROM users WHERE id = ?')
      .get(id);
    return row ? mapUserRow(row) : null;
  }

  create(data: { email: string; passwordHash: string; firstName: string; lastName: string }): IUser {
    const id = uuidv4();
    getDb().prepare(`
      INSERT INTO users (id, email, password_hash, first_name, last_name)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, data.email, data.passwordHash, data.firstName, data.lastName);
    return this.findById(id)!;
  }

  // ---- Refresh tokens ----

  findRefreshToken(token: string): { userId: string; token: string; expiresAt: string } | null {
    const row: any = getDb()
      .prepare("SELECT * FROM refresh_tokens WHERE token = ? AND expires_at > datetime('now')")
      .get(token);
    return row ? { userId: row.user_id, token: row.token, expiresAt: row.expires_at } : null;
  }

  storeRefreshToken(userId: string, token: string): void {
    const id = uuidv4();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    getDb().prepare(`
      INSERT INTO refresh_tokens (id, user_id, token, expires_at) VALUES (?, ?, ?, ?)
    `).run(id, userId, token, expiresAt);
  }

  deleteRefreshToken(token: string): void {
    getDb().prepare('DELETE FROM refresh_tokens WHERE token = ?').run(token);
  }
}

export const accountRepository = new AccountRepository();
