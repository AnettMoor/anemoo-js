import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { getPool } from '../db/database.js';

const app = createApp();

let token: string;

const validUser = {
  email: 'prio-user@example.com',
  password: 'Test123!',
  firstName: 'Prio',
  lastName: 'User',
};

beforeEach(async () => {
  const pool = getPool();
  await pool.query('DELETE FROM todo_tasks');
  await pool.query('DELETE FROM todo_priorities');
  await pool.query('DELETE FROM todo_categories');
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

describe('POST /api/v1/TodoPriorities', () => {
  it('should create a priority', async () => {
    const res = await request(app)
      .post('/api/v1/TodoPriorities')
      .set(auth())
      .send({ priorityName: 'High' });

    expect(res.status).toBe(201);
    expect(res.body.priorityName).toBe('High');
    expect(res.body).toHaveProperty('id');
  });
});

describe('GET /api/v1/TodoPriorities', () => {
  it('should return all priorities for user', async () => {
    await request(app)
      .post('/api/v1/TodoPriorities')
      .set(auth())
      .send({ priorityName: 'High' });
    await request(app)
      .post('/api/v1/TodoPriorities')
      .set(auth())
      .send({ priorityName: 'Low' });

    const res = await request(app)
      .get('/api/v1/TodoPriorities')
      .set(auth());

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });
});

describe('PUT /api/v1/TodoPriorities/:id', () => {
  it('should fully replace a priority', async () => {
    const created = await request(app)
      .post('/api/v1/TodoPriorities')
      .set(auth())
      .send({ priorityName: 'Old' });

    const res = await request(app)
      .put(`/api/v1/TodoPriorities/${created.body.id}`)
      .set(auth())
      .send({
        id: created.body.id,
        priorityName: 'New',
        prioritySort: 10,
        syncDt: new Date().toISOString(),
        tag: 'updated',
      });

    expect(res.status).toBe(200);
    expect(res.body.priorityName).toBe('New');
    expect(res.body.tag).toBe('updated');
  });

  it('should require tag field', async () => {
    const created = await request(app)
      .post('/api/v1/TodoPriorities')
      .set(auth())
      .send({ priorityName: 'Test' });

    const res = await request(app)
      .put(`/api/v1/TodoPriorities/${created.body.id}`)
      .set(auth())
      .send({
        id: created.body.id,
        priorityName: 'New',
        prioritySort: 0,
        syncDt: new Date().toISOString(),
      });

    expect(res.status).toBe(400);
  });

  it('should reject body id mismatch', async () => {
    const created = await request(app)
      .post('/api/v1/TodoPriorities')
      .set(auth())
      .send({ priorityName: 'Test' });

    const res = await request(app)
      .put(`/api/v1/TodoPriorities/${created.body.id}`)
      .set(auth())
      .send({
        id: '00000000-0000-0000-0000-000000000000',
        priorityName: 'New',
        prioritySort: 0,
        syncDt: new Date().toISOString(),
        tag: '',
      });

    expect(res.status).toBe(400);
  });
});

describe('DELETE /api/v1/TodoPriorities/:id', () => {
  it('should delete a priority', async () => {
    const created = await request(app)
      .post('/api/v1/TodoPriorities')
      .set(auth())
      .send({ priorityName: 'Delete me' });

    const res = await request(app)
      .delete(`/api/v1/TodoPriorities/${created.body.id}`)
      .set(auth());

    expect(res.status).toBe(204);
  });

  it('should return 404 for non-existent', async () => {
    const res = await request(app)
      .delete('/api/v1/TodoPriorities/00000000-0000-0000-0000-000000000000')
      .set(auth());

    expect(res.status).toBe(404);
  });
});
