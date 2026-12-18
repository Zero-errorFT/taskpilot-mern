const json = async (response) => {
  if (!response.ok) {
    const body = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(body.error || 'Request failed');
  }
  if (response.status === 204) return null;
  return response.json();
};

export const taskApi = {
  list: async (params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, value]) => value),
    );
    const response = await fetch(`/api/tasks${query.size ? `?${query}` : ''}`);
    return json(response);
  },
  create: async (task) =>
    json(await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task),
    })),
  update: async (id, task) =>
    json(await fetch(`/api/tasks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task),
    })),
  remove: async (id) =>
    json(await fetch(`/api/tasks/${id}`, { method: 'DELETE' })),
};
