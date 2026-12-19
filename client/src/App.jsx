import { useEffect, useMemo, useRef, useState } from 'react';
import { taskApi } from './api.js';

const emptyTask = {
  title: '',
  description: '',
  priority: 'medium',
  status: 'todo',
  dueDate: '',
};

function formatDate(value) {
  if (!value) return 'No due date';
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(value));
}

function dateKeyInLocalTime(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function isOverdue(task) {
  return task.status !== 'done'
    && task.dueDate
    && new Date(task.dueDate).toISOString().slice(0, 10) < dateKeyInLocalTime(new Date());
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [draft, setDraft] = useState(emptyTask);
  const [editingId, setEditingId] = useState(null);
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const latestRequest = useRef(0);

  async function loadTasks(params = { status, priority, search: debouncedSearch }, signal) {
    const requestId = ++latestRequest.current;
    try {
      const data = await taskApi.list(params, { signal });
      if (requestId === latestRequest.current) {
        setTasks(data);
        setError('');
      }
    } catch (requestError) {
      if (requestId === latestRequest.current && requestError.name !== 'AbortError') {
        setError(requestError.message);
      }
    } finally {
      if (requestId === latestRequest.current) setLoading(false);
    }
  }

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setDebouncedSearch(search), 300);
    return () => window.clearTimeout(timeoutId);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();
    loadTasks({ status, priority, search: debouncedSearch }, controller.signal);
    return () => {
      controller.abort();
      latestRequest.current += 1;
    };
  }, [status, priority, debouncedSearch]);

  const counts = useMemo(() => ({
    total: tasks.length,
    done: tasks.filter((task) => task.status === 'done').length,
    overdue: tasks.filter(isOverdue).length,
  }), [tasks]);

  function editTask(task) {
    setEditingId(task._id);
    setDraft({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
    });
  }

  function resetForm() {
    setEditingId(null);
    setDraft(emptyTask);
  }

  async function submitTask(event) {
    event.preventDefault();
    const title = draft.title.trim();
    if (title.length < 2) {
      setError(title ? 'Title must be at least 2 characters' : 'Title is required');
      return;
    }
    try {
      const payload = { ...draft, title, dueDate: draft.dueDate || null };
      if (editingId) await taskApi.update(editingId, payload);
      else await taskApi.create(payload);
      resetForm();
      await loadTasks();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function changeStatus(task, nextStatus) {
    try {
      await taskApi.update(task._id, { status: nextStatus });
      await loadTasks();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function deleteTask(task) {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    try {
      await taskApi.remove(task._id);
      if (editingId === task._id) resetForm();
      await loadTasks();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div>
          <p className="eyebrow">TaskPilot</p>
          <h1>My tasks</h1>
        </div>
        <div className="stats" aria-label="Task summary">
          <div><strong>{counts.total}</strong><span>Visible</span></div>
          <div><strong>{counts.done}</strong><span>Done</span></div>
          <div><strong>{counts.overdue}</strong><span>Overdue</span></div>
        </div>
        <form className="task-form" onSubmit={submitTask}>
          <h2>{editingId ? 'Edit task' : 'Add a task'}</h2>
          <label>
            Title
            <input
              value={draft.title}
              onChange={(event) => setDraft({ ...draft, title: event.target.value })}
              placeholder="Prepare presentation"
              maxLength="100"
              minLength="2"
            />
          </label>
          <label>
            Description
            <textarea
              value={draft.description}
              onChange={(event) => setDraft({ ...draft, description: event.target.value })}
              placeholder="Optional notes"
              maxLength="1000"
              rows="3"
            />
          </label>
          <div className="form-row">
            <label>
              Priority
              <select value={draft.priority} onChange={(event) => setDraft({ ...draft, priority: event.target.value })}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
            <label>
              Status
              <select value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value })}>
                <option value="todo">To do</option>
                <option value="in-progress">In progress</option>
                <option value="done">Done</option>
              </select>
            </label>
          </div>
          <label>
            Due date
            <input type="date" value={draft.dueDate} onChange={(event) => setDraft({ ...draft, dueDate: event.target.value })} />
          </label>
          <div className="form-actions">
            <button type="submit" className="primary">{editingId ? 'Save changes' : 'Add task'}</button>
            {editingId && <button type="button" className="text-button" onClick={resetForm}>Cancel</button>}
          </div>
        </form>
      </aside>

      <section className="task-panel">
        <div className="toolbar">
          <input
            className="search"
            aria-label="Search tasks"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search tasks"
          />
          <select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">All statuses</option>
            <option value="todo">To do</option>
            <option value="in-progress">In progress</option>
            <option value="done">Done</option>
          </select>
          <select aria-label="Filter by priority" value={priority} onChange={(event) => setPriority(event.target.value)}>
            <option value="">All priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        {error && <div className="alert" role="alert">{error}</div>}

        <div className="task-list" aria-live="polite">
          {loading ? (
            <p className="empty">Loading tasks...</p>
          ) : tasks.length === 0 ? (
            <div className="empty">
              <strong>No tasks found</strong>
              <span>Add your first task or adjust the filters.</span>
            </div>
          ) : tasks.map((task) => (
            <article className={`task-card ${task.status === 'done' ? 'done' : ''}`} key={task._id}>
              <button
                className={`check ${task.status === 'done' ? 'checked' : ''}`}
                aria-label={task.status === 'done' ? `Mark ${task.title} incomplete` : `Complete ${task.title}`}
                onClick={() => changeStatus(task, task.status === 'done' ? 'todo' : 'done')}
              >
                {task.status === 'done' ? '✓' : ''}
              </button>
              <div className="task-content">
                <div className="task-heading">
                  <h3>{task.title}</h3>
                  <span className={`priority ${task.priority}`}>{task.priority}</span>
                </div>
                {task.description && <p>{task.description}</p>}
                <div className="task-meta">
                  <span className={isOverdue(task) ? 'overdue' : ''}>{formatDate(task.dueDate)}</span>
                  <select
                    aria-label={`Status for ${task.title}`}
                    value={task.status}
                    onChange={(event) => changeStatus(task, event.target.value)}
                  >
                    <option value="todo">To do</option>
                    <option value="in-progress">In progress</option>
                    <option value="done">Done</option>
                  </select>
                </div>
              </div>
              <div className="card-actions">
                <button className="text-button" onClick={() => editTask(task)}>Edit</button>
                <button className="text-button danger" onClick={() => deleteTask(task)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
