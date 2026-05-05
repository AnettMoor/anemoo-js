// src/__tests__/tasks.test.ts — lecture-aligned integration test
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import fs from 'fs';

// Configure env BEFORE importing app modules.
const TEST_DB = 'test-task-api.db';
process.env.DB_PATH = TEST_DB;
process.env.JWT_SECRET = 'test-secret-key-at-least-32-chars-long';

const { default: app } = await import('../app.js');
const { initializeDatabase, closeDb } = await import('../db/database.js');

let jwt: string;

beforeAll(async () => {
  initializeDatabase();

  const res = await request(app)
    .post('/api/v1/account/register')
    .send({ email: 'test@test.com', password: 'password123', firstName: 'Test', lastName: 'User' });

  jwt = res.body.token;
});

afterAll(() => {
  closeDb();

  // Clean up test database
  if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB);
  if (fs.existsSync(`${TEST_DB}-wal`)) fs.unlinkSync(`${TEST_DB}-wal`);
  if (fs.existsSync(`${TEST_DB}-shm`)) fs.unlinkSync(`${TEST_DB}-shm`);
});

describe('Tasks API', () => {
  it('returns 401 without auth header', async () => {
    const res = await request(app).get('/api/v1/tasks');
    expect(res.status).toBe(401);
  });

  it('creates and retrieves a task', async () => {
    const createRes = await request(app)
      .post('/api/v1/tasks')
      .set('Authorization', `Bearer ${jwt}`)
      .send({ title: 'Test task' });

    expect(createRes.status).toBe(201);
    expect(createRes.body.title).toBe('Test task');
    expect(createRes.body.id).toBeDefined();
    expect(createRes.body.status).toBe('todo');
    expect(createRes.body.priority).toBe('medium');

    const getRes = await request(app)
      .get(`/api/v1/tasks/${createRes.body.id}`)
      .set('Authorization', `Bearer ${jwt}`);

    expect(getRes.status).toBe(200);
    expect(getRes.body.title).toBe('Test task');
  });

  it('validates create task requires title', async () => {
    const res = await request(app)
      .post('/api/v1/tasks')
      .set('Authorization', `Bearer ${jwt}`)
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.errors).toBeDefined();
  });

  it('PUT replaces a task (all fields required)', async () => {
    const created = await request(app)
      .post('/api/v1/tasks')
      .set('Authorization', `Bearer ${jwt}`)
      .send({ title: 'Original' });

    const res = await request(app)
      .put(`/api/v1/tasks/${created.body.id}`)
      .set('Authorization', `Bearer ${jwt}`)
      .send({
        title: 'Updated',
        description: 'new desc',
        status: 'in_progress',
        priority: 'high',
        dueDate: null,
        categoryId: null,
      });

    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Updated');
    expect(res.body.status).toBe('in_progress');
  });

  it('PUT returns 400 when fields missing', async () => {
    const created = await request(app)
      .post('/api/v1/tasks')
      .set('Authorization', `Bearer ${jwt}`)
      .send({ title: 'Test' });

    const res = await request(app)
      .put(`/api/v1/tasks/${created.body.id}`)
      .set('Authorization', `Bearer ${jwt}`)
      .send({ title: 'Only title' });

    expect(res.status).toBe(400);
    expect(res.body.errors).toBeDefined();
  });

  it('PATCH partially updates a task', async () => {
    const created = await request(app)
      .post('/api/v1/tasks')
      .set('Authorization', `Bearer ${jwt}`)
      .send({ title: 'Original' });

    const res = await request(app)
      .patch(`/api/v1/tasks/${created.body.id}`)
      .set('Authorization', `Bearer ${jwt}`)
      .send({ status: 'done' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('done');
    expect(res.body.title).toBe('Original'); // unchanged
  });

  it('deletes a task', async () => {
    const created = await request(app)
      .post('/api/v1/tasks')
      .set('Authorization', `Bearer ${jwt}`)
      .send({ title: 'Delete me' });

    const res = await request(app)
      .delete(`/api/v1/tasks/${created.body.id}`)
      .set('Authorization', `Bearer ${jwt}`);

    expect(res.status).toBe(204);
  });

  it('returns 404 for unknown endpoint', async () => {
    const res = await request(app).get('/api/v1/nonexistent');
    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
  });
});
