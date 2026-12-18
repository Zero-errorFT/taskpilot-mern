import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { Task } from './models/task.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
  app.use(express.json({ limit: '10kb' }));
  app.use(morgan(process.env.NODE_ENV === 'test' ? 'tiny' : 'dev'));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/tasks', async (req, res, next) => {
    try {
      const filter = {};
      if (['todo', 'in-progress', 'done'].includes(req.query.status)) {
        filter.status = req.query.status;
      }
      if (['low', 'medium', 'high'].includes(req.query.priority)) {
        filter.priority = req.query.priority;
      }
      if (typeof req.query.search === 'string' && req.query.search.trim()) {
        const escaped = req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        filter.$or = [
          { title: { $regex: escaped, $options: 'i' } },
          { description: { $regex: escaped, $options: 'i' } },
        ];
      }
      const tasks = await Task.find(filter).sort({ status: 1, dueDate: 1, createdAt: -1 });
      res.json(tasks);
    } catch (error) {
      next(error);
    }
  });

  app.get('/api/tasks/:id', async (req, res, next) => {
    try {
      const task = await Task.findById(req.params.id);
      if (!task) return res.status(404).json({ error: 'Task not found' });
      res.json(task);
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/tasks', async (req, res, next) => {
    try {
      const task = await Task.create(req.body);
      res.status(201).json(task);
    } catch (error) {
      next(error);
    }
  });

  app.patch('/api/tasks/:id', async (req, res, next) => {
    try {
      const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
        returnDocument: 'after',
        runValidators: true,
      });
      if (!task) return res.status(404).json({ error: 'Task not found' });
      res.json(task);
    } catch (error) {
      next(error);
    }
  });

  app.delete('/api/tasks/:id', async (req, res, next) => {
    try {
      const task = await Task.findByIdAndDelete(req.params.id);
      if (!task) return res.status(404).json({ error: 'Task not found' });
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  app.use((req, res) => {
    res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
  });

  app.use((error, _req, res, _next) => {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        error: 'Validation failed',
        details: Object.fromEntries(
          Object.entries(error.errors).map(([field, issue]) => [field, issue.message]),
        ),
      });
    }
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid task id' });
    }
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}
