import { getPool } from '../database.js';
import type { UserRow } from '../../types/index.js';

export async function findUserByEmail(email: string): Promise<UserRow | undefined> {
  const { rows } = await getPool().query(
    'SELECT * FROM users WHERE LOWER(email) = LOWER($1)',
    [email],
  );
  return rows[0] as UserRow | undefined;
}

export async function findUserById(id: string): Promise<UserRow | undefined> {
  const { rows } = await getPool().query(
    'SELECT * FROM users WHERE id = $1',
    [id],
  );
  return rows[0] as UserRow | undefined;
}

export async function createUser(user: {
  id: string;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
}): Promise<void> {
  await getPool().query(
    `INSERT INTO users (id, email, "passwordHash", "firstName", "lastName")
     VALUES ($1, $2, $3, $4, $5)`,
    [user.id, user.email, user.passwordHash, user.firstName, user.lastName],
  );
}
