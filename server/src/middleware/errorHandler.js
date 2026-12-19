export function errorHandler(error, _req, res, _next) {
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Validation failed',
      details: Object.fromEntries(
        Object.entries(error.errors).map(([field, issue]) => [field, issue.message]),
      ),
    });
  }
  if (error.name === 'CastError') {
    const message = error.path === '_id'
      ? 'Invalid task id'
      : `Invalid value for ${error.path}`;
    return res.status(400).json({ error: message });
  }
  if (Number.isInteger(error.status) && error.status >= 400 && error.status < 500) {
    const message = error.type === 'entity.parse.failed'
      ? 'Invalid JSON'
      : error.type === 'entity.too.large'
        ? 'Request body too large'
        : error.message;
    return res.status(error.status).json({ error: message });
  }
  console.error(error);
  res.status(500).json({ error: 'Internal server error' });
}
