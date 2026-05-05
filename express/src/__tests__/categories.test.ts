import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { getPool } from '../db/database.js';

const app = createApp();

let token: string;

const validUser = {
  email: 'cat-user@example.com',
  password: 'Test123!',
  firstName: 'Cat',
  lastName: 'User',
};

beforeEach(async () => {
  const pool = getPool();
  await pool.query('DELETE FROM todo_tasks');
  await pool.query('DELETE FROM todo_categories');
  await pool.query('DELETE FROM todo_priorities');
  await pool.query('DELETE FROM refresh_tokens');
  await pool.query('DELETE FROM users');

  const reg = await request(app)
    .post('/api/v1/Account/Register')
    .send(validUser);
  token = reg.body.token;
});

function auth() {
  return { Authorization: `Bearer ${token}` };
}

describe('GET /api/v1/TodoCategories', () => {
  it('should return empty array', async () => {
    const res = await request(app)
      .get('/api/v1/TodoCategories')
      .set(auth());

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

describe('POST /api/v1/TodoCategories', () => {
  it('should create a category', async () => {
    const res = await request(app)
      .post('/api/v1/TodoCategories')
      .set(auth())
      .send({ categoryName: 'Work' });

    expect(res.status).toBe(201);
    expect(res.body.categoryName).toBe('Work');
    expect(res.body).toHaveProperty('id');
    expect(res.body).toHaveProperty('appUserId');
  });
});

describe('GET /api/v1/TodoCategories/:id', () => {
  it('should return a specific category', async () => {
    const created = await request(app)
      .post('/api/v1/TodoCategories')
      .set(auth())
      .send({ categoryName: 'Personal' });

    const res = await request(app)
      .get(`/api/v1/TodoCategories/${created.body.id}`)
      .set(auth());

    expect(res.status).toBe(200);
    expect(res.body.categoryName).toBe('Personal');
  });

  it('should return 404 for non-existent category', async () => {
    const res = await request(app)
      .get('/api/v1/TodoCategories/00000000-0000-0000-0000-000000000000')
      .set(auth());

    expect(res.status).toBe(404);
  });
});

describe('PUT /api/v1/TodoCategories/:id', () => {
  it('should fully replace a category', async () => {
    const created = await request(app)
      .post('/api/v1/TodoCategories')
      .set(auth())
      .send({ categoryName: 'Old' });

    const res = await request(app)
      .put(`/api/v1/TodoCategories/${created.body.id}`)
      .set(auth())
      .send({
        id: created.body.id,
        categoryName: 'New',
        categorySort: 5,
        syncDt: new Date().toISOString(),
        tag: 'updated',
      });

    expect(res.status).toBe(200);
    expect(res.body.categoryName).toBe('New');
    expect(res.body.categorySort).toBe(5);
    expect(res.body.tag).toBe('updated');
  });

  it('should require tag field (full replacement)', async () => {
    const created = await request(app)
      .post('/api/v1/TodoCategories')
      .set(auth())
      .send({ categoryName: 'Test' });

    const res = await request(app)
      .put(`/api/v1/TodoCategories/${created.body.id}`)
      .set(auth())
      .send({
        id: created.body.id,
        categoryName: 'New',
        categorySort: 0,
        syncDt: new Date().toISOString(),
        // tag is missing
      });

    expect(res.status).toBe(400);
  });

  it('should reject body id mismatch', async () => {
    const created = await request(app)
      .post('/api/v1/TodoCategories')
      .set(auth())
      .send({ categoryName: 'Test' });

    const res = await request(app)
      .put(`/api/v1/TodoCategories/${created.body.id}`)
      .set(auth())
      .send({
        id: '00000000-0000-0000-0000-000000000000',
        categoryName: 'New',
        categorySort: 0,
        syncDt: new Date().toISOString(),
        tag: '',
      });

    expect(res.status).toBe(400);
    expect(res.body.messages).toContain('URL id and body id must match.');
  });
});

describe('DELETE /api/v1/TodoCategories/:id', () => {
  it('should delete a category', async () => {
    const created = await request(app)
      .post('/api/v1/TodoCategories')
      .set(auth())
      .send({ categoryName: 'Delete me' });

    const res = await request(app)
      .delete(`/api/v1/TodoCategories/${created.body.id}`)
      .set(auth());

    expect(res.status).toBe(204);
  });

  it('should return 404 for non-existent', async () => {
    const res = await request(app)
      .delete('/api/v1/TodoCategories/00000000-0000-0000-0000-000000000000')
      .set(auth());

    expect(res.status).toBe(404);
  });
});

describe('User isolation', () => {
  it('should not see another user\'s categories', async () => {
    // Create a category as user A
    await request(app)
      .post('/api/v1/TodoCategories')
      .set(auth())
      .send({ categoryName: 'User A cat' });

    // Register user B
    const regB = await request(app)
      .post('/api/v1/Account/Register')
      .send({
        email: 'userb@example.com',
        password: 'Test123!',
        firstName: 'B',
        lastName: 'User',
      });

    // User B should see empty
    const res = await request(app)
      .get('/api/v1/TodoCategories')
      .set({ Authorization: `Bearer ${regB.body.token}` });

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(0);
  });
});
