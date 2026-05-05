import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { getPool } from '../db/database.js';

const app = createApp();
const API_KEY = 'test-api-key';

beforeEach(async () => {
  await getPool().query('DELETE FROM list_items');
});

describe('GET /api/v1/ListItems', () => {
  it('should require apiKey query parameter', async () => {
    const res = await request(app).get('/api/v1/ListItems');
    expect(res.status).toBe(400);
  });

  it('should return empty array when no items', async () => {
    const res = await request(app)
      .get(`/api/v1/ListItems?apiKey=${API_KEY}`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

describe('POST /api/v1/ListItems', () => {
  it('should create a new item', async () => {
    const res = await request(app)
      .post(`/api/v1/ListItems?apiKey=${API_KEY}`)
      .send({ description: 'Test item' });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.description).toBe('Test item');
    expect(res.body.completed).toBe(false);
  });

  it('should reject missing description', async () => {
    const res = await request(app)
      .post(`/api/v1/ListItems?apiKey=${API_KEY}`)
      .send({});

    expect(res.status).toBe(400);
  });
});

describe('GET /api/v1/ListItems/:id', () => {
  it('should return a specific item', async () => {
    const created = await request(app)
      .post(`/api/v1/ListItems?apiKey=${API_KEY}`)
      .send({ description: 'Get me' });

    const res = await request(app)
      .get(`/api/v1/ListItems/${created.body.id}?apiKey=${API_KEY}`);

    expect(res.status).toBe(200);
    expect(res.body.description).toBe('Get me');
  });

  it('should return 404 for non-existent item', async () => {
    const res = await request(app)
      .get(`/api/v1/ListItems/00000000-0000-0000-0000-000000000000?apiKey=${API_KEY}`);

    expect(res.status).toBe(404);
  });
});

describe('PUT /api/v1/ListItems/:id', () => {
  it('should update an existing item', async () => {
    const created = await request(app)
      .post(`/api/v1/ListItems?apiKey=${API_KEY}`)
      .send({ description: 'Original' });

    const res = await request(app)
      .put(`/api/v1/ListItems/${created.body.id}?apiKey=${API_KEY}`)
      .send({
        id: created.body.id,
        description: 'Updated',
        completed: true,
      });

    expect(res.status).toBe(200);
    expect(res.body.description).toBe('Updated');
    expect(res.body.completed).toBe(true);
  });

  it('should reject body id mismatch', async () => {
    const created = await request(app)
      .post(`/api/v1/ListItems?apiKey=${API_KEY}`)
      .send({ description: 'Original' });

    const res = await request(app)
      .put(`/api/v1/ListItems/${created.body.id}?apiKey=${API_KEY}`)
      .send({
        id: '00000000-0000-0000-0000-000000000000',
        description: 'Updated',
        completed: true,
      });

    expect(res.status).toBe(400);
  });

  it('should return 404 for non-existent item', async () => {
    const fakeId = '00000000-0000-0000-0000-000000000000';
    const res = await request(app)
      .put(`/api/v1/ListItems/${fakeId}?apiKey=${API_KEY}`)
      .send({ id: fakeId, description: 'X', completed: false });

    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/v1/ListItems/:id', () => {
  it('should delete an existing item', async () => {
    const created = await request(app)
      .post(`/api/v1/ListItems?apiKey=${API_KEY}`)
      .send({ description: 'Delete me' });

    const res = await request(app)
      .delete(`/api/v1/ListItems/${created.body.id}?apiKey=${API_KEY}`);

    expect(res.status).toBe(204);
  });

  it('should return 404 for non-existent item', async () => {
    const res = await request(app)
      .delete(`/api/v1/ListItems/00000000-0000-0000-0000-000000000000?apiKey=${API_KEY}`);

    expect(res.status).toBe(404);
  });
});

describe('ListItems filtering by completed', () => {
  it('should filter by completed=true', async () => {
    // Create two items
    const item1 = await request(app)
      .post(`/api/v1/ListItems?apiKey=${API_KEY}`)
      .send({ description: 'Done', completed: true });
    await request(app)
      .post(`/api/v1/ListItems?apiKey=${API_KEY}`)
      .send({ description: 'Not done' });

    const res = await request(app)
      .get(`/api/v1/ListItems?apiKey=${API_KEY}&completed=true`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].id).toBe(item1.body.id);
  });
});
