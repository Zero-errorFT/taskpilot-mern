import { Task } from '../models/task.js';

const taskFields = ['title', 'description', 'priority', 'status', 'dueDate'];

function pickTaskFields(body = {}) {
  return Object.fromEntries(
    taskFields
      .filter((field) => Object.hasOwn(body, field))
      .map((field) => [field, body[field]]),
  );
}

export async function listTasks(req, res) {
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
  const tasks = await Task.find(filter).sort({ createdAt: -1 });
  res.json(tasks);
}

export async function getTask(req, res) {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json(task);
}

export async function createTask(req, res) {
  const task = await Task.create(pickTaskFields(req.body));
  res.status(201).json(task);
}

export async function updateTask(req, res) {
  const task = await Task.findByIdAndUpdate(
    req.params.id,
    pickTaskFields(req.body),
    { returnDocument: 'after', runValidators: true },
  );
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json(task);
}

export async function deleteTask(req, res) {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.status(204).send();
}
