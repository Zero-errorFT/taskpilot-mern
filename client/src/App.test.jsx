import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App.jsx';

beforeEach(() => {
  globalThis.fetch = vi.fn(async (url, options = {}) => {
    if (url === '/api/tasks' && !options.method) {
      return new Response(JSON.stringify([]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response(JSON.stringify({}), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('FocusBoard', () => {
  it('renders the empty state and task form', async () => {
    render(<App />);
    expect(await screen.findByText('No tasks found')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Add a task' })).toBeInTheDocument();
  });

  it('requires a task title before submission', async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText('No tasks found');
    await user.click(screen.getByRole('button', { name: 'Add task' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Title is required');
  });

  it('sends a valid task to the API', async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText('No tasks found');
    await user.type(screen.getByLabelText('Title'), 'Ship feature');
    await user.click(screen.getByRole('button', { name: 'Add task' }));

    await waitFor(() => {
      expect(globalThis.fetch).toHaveBeenCalledWith('/api/tasks', expect.objectContaining({
        method: 'POST',
      }));
    });
  });
});
