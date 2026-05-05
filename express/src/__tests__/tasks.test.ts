import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { getPool } from '../db/database.js';

const app = createApp();

let token: string;

const validUser = {
  email: 'task-user@example.com',
  password: 'Test123!',
  firstName: 'Task',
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

describe('POST /api/v1/TodoTasks', () => {
  it('should create a task', async () => {
    const res = await request(app)
      .post('/api/v1/TodoTasks')
      .set(auth())
      .send({ taskName: 'My Task' });

    expect(res.status).toBe(201);
    expect(res.body.taskName).toBe('My Task');
    expect(res.body.isCompleted).toBe(false);
    expect(res.body.isArchived).toBe(false);
    expect(res.body).toHaveProperty('id');
    expect(res.body).toHaveProperty('appUserId');
  });
});

describe('GET /api/v1/TodoTasks', () => {
  it('should return all tasks for user', async () => {
    await request(app)
      .post('/api/v1/TodoTasks')
      .set(auth())
      .send({ taskName: 'Task 1' });
    await request(app)
      .post('/api/v1/TodoTasks')
      .set(auth())
      .send({ taskName: 'Task 2' });

    const res = await request(app)
      .get('/api/v1/TodoTasks')
      .set(auth());

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });
});

describe('GET /api/v1/TodoTasks/:id', () => {
  it('should return a specific task', async () => {
    const created = await request(app)
      .post('/api/v1/TodoTasks')
      .set(auth())
      .send({ taskName: 'Find me' });

    const res = await request(app)
      .get(`/api/v1/TodoTasks/${created.body.id}`)
      .set(auth());

    expect(res.status).toBe(200);
    expect(res.body.taskName).toBe('Find me');
  });

  it('should return 404 for non-existent task', async () => {
    const res = await request(app)
      .get('/api/v1/TodoTasks/00000000-0000-0000-0000-000000000000')
      .set(auth());

    expect(res.status).toBe(404);
  });
});

describe('PUT /api/v1/TodoTasks/:id', () => {
  it('should fully replace a task (all fields required)', async () => {
    const created = await request(app)
      .post('/api/v1/TodoTasks')
      .set(auth())
      .send({ taskName: 'Original' });

    const res = await request(app)
      .put(`/api/v1/TodoTasks/${created.body.id}`)
      .set(auth())
      .send({
        id: created.body.id,
        taskName: 'Updated',
        taskSort: 5,
        createdDt: created.body.createdDt,
        isCompleted: true,
        isArchived: false,
      });

    expect(res.status).toBe(200);
    expect(res.body.taskName).toBe('Updated');
    expect(res.body.isCompleted).toBe(true);
    expect(res.body.taskSort).toBe(5);
  });

  it('should require isCompleted and isArchived (full replacement)', async () => {
    const created = await request(app)
      .post('/api/v1/TodoTasks')
      .set(auth())
      .send({ taskName: 'Test' });

    const res = await request(app)
      .put(`/api/v1/TodoTasks/${created.body.id}`)
      .set(auth())
      .send({
        id: created.body.id,
        taskName: 'Updated',
        taskSort: 0,
        // missing createdDt, isCompleted, isArchived
      });

    expect(res.status).toBe(400);
  });

  it('should reject body id mismatch', async () => {
    const created = await request(app)
      .post('/api/v1/TodoTasks')
      .set(auth())
      .send({ taskName: 'Test' });

    const res = await request(app)
      .put(`/api/v1/TodoTasks/${created.body.id}`)
      .set(auth())
      .send({
        id: '00000000-0000-0000-0000-000000000000',
        taskName: 'Updated',
        taskSort: 0,
        createdDt: new Date().toISOString(),
        isCompleted: false,
        isArchived: false,
      });

    expect(res.status).toBe(400);
    expect(res.body.messages).toContain('URL id and body id must match.');
  });

  it('should return 404 for non-existent task', async () => {
    const fakeId = '00000000-0000-0000-0000-000000000000';
    const res = await request(app)
      .put(`/api/v1/TodoTasks/${fakeId}`)
      .set(auth())
      .send({
        id: fakeId,
        taskName: 'Ghost',
        taskSort: 0,
        createdDt: new Date().toISOString(),
        isCompleted: false,
        isArchived: false,
      });

    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/v1/TodoTasks/:id', () => {
  it('should delete a task', async () => {
    const created = await request(app)
      .post('/api/v1/TodoTasks')
      .set(auth())
      .send({ taskName: 'Delete me' });

    const res = await request(app)
      .delete(`/api/v1/TodoTasks/${created.body.id}`)
      .set(auth());

    expect(res.status).toBe(204);
  });

  it('should return 404 for non-existent', async () => {
    const res = await request(app)
      .delete('/api/v1/TodoTasks/00000000-0000-0000-0000-000000000000')
      .set(auth());

    expect(res.status).toBe(404);
  });
});

describe('User isolation for tasks', () => {
  it('should not see another user\'s tasks', async () => {
    await request(app)
      .post('/api/v1/TodoTasks')
      .set(auth())
      .send({ taskName: 'User A task' });

    const regB = await request(app)
      .post('/api/v1/Account/Register')
      .send({
        email: 'taskb@example.com',
        password: 'Test123!',
        firstName: 'B',
        lastName: 'User',
      });

    const res = await request(app)
      .get('/api/v1/TodoTasks')
      .set({ Authorization: `Bearer ${regB.body.token}` });

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(0);
  });
});
