import { afterEach, describe, expect, it, vi } from 'vitest';
import { taskApi } from './api.js';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('task API client', () => {
  it('includes server validation details in the thrown error', async () => {
    globalThis.fetch = vi.fn(async () => new Response(JSON.stringify({
      error: 'Validation failed',
      details: { title: 'Title must be at least 2 characters' },
    }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    }));

    await expect(taskApi.create({ title: 'A' }))
      .rejects.toThrow('Validation failed: Title must be at least 2 characters');
  });
});
