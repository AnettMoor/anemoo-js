// src/__tests__/tasks.test.ts — integration tests for TodoTasks API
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

describe('TodoTasks API', () => {
  it('returns 401 without auth header', async () => {
    const res = await request(app).get('/api/v1/TodoTasks');
    expect(res.status).toBe(401);
  });

  it('creates and retrieves a task', async () => {
    const createRes = await request(app)
      .post('/api/v1/TodoTasks')
      .set('Authorization', `Bearer ${jwt}`)
      .send({ taskName: 'Test task' });

    expect(createRes.status).toBe(201);
    expect(createRes.body.taskName).toBe('Test task');
    expect(createRes.body.id).toBeDefined();
    expect(createRes.body.isCompleted).toBe(false);

    const getRes = await request(app)
      .get(`/api/v1/TodoTasks/${createRes.body.id}`)
      .set('Authorization', `Bearer ${jwt}`);

    expect(getRes.status).toBe(200);
    expect(getRes.body.taskName).toBe('Test task');
  });

  it('validates create task requires taskName', async () => {
    const res = await request(app)
      .post('/api/v1/TodoTasks')
      .set('Authorization', `Bearer ${jwt}`)
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.messages).toBeDefined();
  });

  it('PUT updates a task', async () => {
    const created = await request(app)
      .post('/api/v1/TodoTasks')
      .set('Authorization', `Bearer ${jwt}`)
      .send({ taskName: 'Original' });

    const res = await request(app)
      .put(`/api/v1/TodoTasks/${created.body.id}`)
      .set('Authorization', `Bearer ${jwt}`)
      .send({
        taskName: 'Updated',
        isCompleted: true,
        dueDt: null,
        todoCategoryId: null,
        todoPriorityId: null,
      });

    expect(res.status).toBe(200);
    expect(res.body.taskName).toBe('Updated');
    expect(res.body.isCompleted).toBe(true);
  });

  it('PUT returns 400 when taskName missing', async () => {
    const created = await request(app)
      .post('/api/v1/TodoTasks')
      .set('Authorization', `Bearer ${jwt}`)
      .send({ taskName: 'Test' });

    const res = await request(app)
      .put(`/api/v1/TodoTasks/${created.body.id}`)
      .set('Authorization', `Bearer ${jwt}`)
      .send({ isCompleted: true });

    expect(res.status).toBe(400);
    expect(res.body.messages).toBeDefined();
  });

  it('deletes a task', async () => {
    const created = await request(app)
      .post('/api/v1/TodoTasks')
      .set('Authorization', `Bearer ${jwt}`)
      .send({ taskName: 'Delete me' });

    const res = await request(app)
      .delete(`/api/v1/TodoTasks/${created.body.id}`)
      .set('Authorization', `Bearer ${jwt}`);

    expect(res.status).toBe(204);
  });

  it('returns 404 for unknown endpoint', async () => {
    const res = await request(app).get('/api/v1/nonexistent');
    expect(res.status).toBe(404);
    expect(res.body.message).toBeDefined();
  });
});
