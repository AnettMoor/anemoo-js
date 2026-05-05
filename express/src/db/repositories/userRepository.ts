import { getDb, saveDb } from '../database.js';
import type { UserRow } from '../../types/index.js';

export function findUserByEmail(email: string): UserRow | undefined {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM users WHERE email = ? COLLATE NOCASE');
  stmt.bind([email]);
  if (stmt.step()) {
    const row = stmt.getAsObject() as unknown as UserRow;
    stmt.free();
    return row;
  }
  stmt.free();
  return undefined;
}

export function findUserById(id: string): UserRow | undefined {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM users WHERE id = ?');
  stmt.bind([id]);
  if (stmt.step()) {
    const row = stmt.getAsObject() as unknown as UserRow;
    stmt.free();
    return row;
  }
  stmt.free();
  return undefined;
}

export function createUser(user: {
  id: string;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
}): void {
  const db = getDb();
  db.run(
    `INSERT INTO users (id, email, passwordHash, firstName, lastName)
     VALUES (?, ?, ?, ?, ?)`,
    [user.id, user.email, user.passwordHash, user.firstName, user.lastName],
  );
  saveDb();
}
