import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { getPool } from '../db/database.js';

const app = createApp();

beforeEach(async () => {
  const pool = getPool();
  await pool.query('DELETE FROM refresh_tokens');
  await pool.query('DELETE FROM todo_tasks');
  await pool.query('DELETE FROM todo_categories');
  await pool.query('DELETE FROM todo_priorities');
  await pool.query('DELETE FROM users');
});

const validUser = {
  email: 'test@example.com',
  password: 'Test123!',
  firstName: 'Test',
  lastName: 'User',
};

describe('POST /api/v1/Account/Register', () => {
  it('should register a new user and return tokens', async () => {
    const res = await request(app)
      .post('/api/v1/Account/Register')
      .send(validUser);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body).toHaveProperty('refreshToken');
    expect(res.body.firstName).toBe('Test');
    expect(res.body.lastName).toBe('User');
  });

  it('should reject duplicate email', async () => {
    await request(app).post('/api/v1/Account/Register').send(validUser);
    const res = await request(app)
      .post('/api/v1/Account/Register')
      .send(validUser);

    expect(res.status).toBe(400);
    expect(res.body.messages).toContain('Email already registered.');
  });

  it('should reject invalid email format', async () => {
    const res = await request(app)
      .post('/api/v1/Account/Register')
      .send({ ...validUser, email: 'not-an-email' });

    expect(res.status).toBe(400);
    expect(res.body.messages).toContain('Invalid email format.');
  });

  it('should reject weak password (no uppercase)', async () => {
    const res = await request(app)
      .post('/api/v1/Account/Register')
      .send({ ...validUser, password: 'test123!' });

    expect(res.status).toBe(400);
  });

  it('should reject missing fields', async () => {
    const res = await request(app)
      .post('/api/v1/Account/Register')
      .send({ email: 'a@b.com' });

    expect(res.status).toBe(400);
  });
});

describe('POST /api/v1/Account/Login', () => {
  it('should login with correct credentials', async () => {
    await request(app).post('/api/v1/Account/Register').send(validUser);

    const res = await request(app)
      .post('/api/v1/Account/Login')
      .send({ email: validUser.email, password: validUser.password });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body).toHaveProperty('refreshToken');
  });

  it('should reject wrong password', async () => {
    await request(app).post('/api/v1/Account/Register').send(validUser);

    const res = await request(app)
      .post('/api/v1/Account/Login')
      .send({ email: validUser.email, password: 'WrongPass1!' });

    expect(res.status).toBe(401);
  });

  it('should reject non-existent user', async () => {
    const res = await request(app)
      .post('/api/v1/Account/Login')
      .send({ email: 'nobody@example.com', password: 'Test123!' });

    expect(res.status).toBe(401);
  });
});

describe('POST /api/v1/Account/RefreshToken', () => {
  it('should issue new tokens with valid refresh token', async () => {
    const reg = await request(app)
      .post('/api/v1/Account/Register')
      .send(validUser);

    const res = await request(app)
      .post('/api/v1/Account/RefreshToken')
      .send({ jwt: reg.body.token, refreshToken: reg.body.refreshToken });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body).toHaveProperty('refreshToken');
    // Old refresh token should be invalidated
    expect(res.body.refreshToken).not.toBe(reg.body.refreshToken);
  });

  it('should reject invalid refresh token', async () => {
    const reg = await request(app)
      .post('/api/v1/Account/Register')
      .send(validUser);

    const res = await request(app)
      .post('/api/v1/Account/RefreshToken')
      .send({ jwt: reg.body.token, refreshToken: 'invalid-token' });

    expect(res.status).toBe(401);
  });
});

describe('POST /api/v1/Account/Logout', () => {
  it('should require authentication', async () => {
    const res = await request(app)
      .post('/api/v1/Account/Logout')
      .send({ refreshToken: 'some-token' });

    expect(res.status).toBe(401);
  });

  it('should logout successfully with valid auth', async () => {
    const reg = await request(app)
      .post('/api/v1/Account/Register')
      .send(validUser);

    const res = await request(app)
      .post('/api/v1/Account/Logout')
      .set('Authorization', `Bearer ${reg.body.token}`)
      .send({ refreshToken: reg.body.refreshToken });

    expect(res.status).toBe(200);
  });
});

describe('Auth protection', () => {
  it('should reject access to protected routes without token', async () => {
    const res = await request(app).get('/api/v1/TodoCategories');
    expect(res.status).toBe(401);
  });

  it('should reject access with invalid token', async () => {
    const res = await request(app)
      .get('/api/v1/TodoCategories')
      .set('Authorization', 'Bearer invalid-token');
    expect(res.status).toBe(401);
  });
});
