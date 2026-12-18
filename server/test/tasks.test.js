import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { Task } from '../src/models/task.js';

let mongo;
let app;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  app = createApp();
});

beforeEach(async () => {
  await Task.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe('task API', () => {
  it('creates and lists a valid task', async () => {
    const created = await request(app).post('/api/tasks').send({
      title: 'Study React',
      description: 'Review hooks',
      priority: 'high',
      status: 'todo',
    });

    expect(created.status).toBe(201);
    expect(created.body.title).toBe('Study React');

    const list = await request(app).get('/api/tasks');
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
  });

  it('rejects an empty title', async () => {
    const response = await request(app).post('/api/tasks').send({ title: '' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Validation failed');
  });

  it('updates status and deletes a task', async () => {
    const created = await request(app).post('/api/tasks').send({ title: 'Write tests' });

    const updated = await request(app)
      .patch(`/api/tasks/${created.body._id}`)
      .send({ status: 'done' });
    expect(updated.status).toBe(200);
    expect(updated.body.status).toBe('done');

    const deleted = await request(app).delete(`/api/tasks/${created.body._id}`);
    expect(deleted.status).toBe(204);

    const missing = await request(app).get(`/api/tasks/${created.body._id}`);
    expect(missing.status).toBe(404);
  });

  it('filters and searches tasks', async () => {
    await request(app).post('/api/tasks').send({
      title: 'Prepare interview',
      description: 'Review MERN concepts',
      priority: 'high',
      status: 'in-progress',
    });
    await request(app).post('/api/tasks').send({
      title: 'Buy groceries',
      priority: 'low',
      status: 'todo',
    });

    const response = await request(app).get('/api/tasks').query({
      priority: 'high',
      status: 'in-progress',
      search: 'mern',
    });
    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].title).toBe('Prepare interview');
  });

  it('returns a validation error for an invalid id', async () => {
    const response = await request(app).get('/api/tasks/not-an-id');
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Invalid task id');
  });
});
