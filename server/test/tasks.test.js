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
      isAdmin: true,
    });

    expect(created.status).toBe(201);
    expect(created.body.title).toBe('Study React');
    expect(created.body.isAdmin).toBeUndefined();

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

  it('returns 404 for updates and deletes of missing tasks', async () => {
    const missingId = new mongoose.Types.ObjectId().toString();

    const updated = await request(app)
      .patch(`/api/tasks/${missingId}`)
      .send({ status: 'done' });
    const deleted = await request(app).delete(`/api/tasks/${missingId}`);

    expect(updated.status).toBe(404);
    expect(deleted.status).toBe(404);
  });

  it('rejects invalid priority and status values', async () => {
    const response = await request(app).post('/api/tasks').send({
      title: 'Invalid choices',
      priority: 'urgent',
      status: 'blocked',
    });

    expect(response.status).toBe(400);
    expect(response.body.details).toHaveProperty('priority');
    expect(response.body.details).toHaveProperty('status');
  });

  it('returns a field-specific error for an invalid due date', async () => {
    const created = await request(app).post('/api/tasks').send({ title: 'Schedule work' });
    const response = await request(app)
      .patch(`/api/tasks/${created.body._id}`)
      .send({ dueDate: 'not-a-date' });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Invalid value for dueDate');
  });

  it('returns 400 for malformed JSON', async () => {
    const response = await request(app)
      .post('/api/tasks')
      .set('Content-Type', 'application/json')
      .send('{"title":');

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Invalid JSON');
  });

  it('returns 413 for a request body over the configured limit', async () => {
    const response = await request(app)
      .post('/api/tasks')
      .send({ title: 'Large body', description: 'x'.repeat(11_000) });

    expect(response.status).toBe(413);
    expect(response.body.error).toBe('Request body too large');
  });

  it('lists tasks newest first', async () => {
    const older = await Task.create({ title: 'Older task' });
    const newer = await Task.create({ title: 'Newer task' });
    await Task.updateOne(
      { _id: older._id },
      { $set: { createdAt: new Date('2020-01-01T00:00:00.000Z') } },
    );
    await Task.updateOne(
      { _id: newer._id },
      { $set: { createdAt: new Date('2021-01-01T00:00:00.000Z') } },
    );

    const response = await request(app).get('/api/tasks');

    expect(response.body.map((task) => task.title)).toEqual(['Newer task', 'Older task']);
  });
});
