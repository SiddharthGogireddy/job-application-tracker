// Turns errors into consistent JSON responses: { error, details? }.
// Express knows this is an error handler because it takes 4 arguments.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Mongoose schema validation failed: report each bad field.
  if (err.name === 'ValidationError') {
    const details = Object.fromEntries(Object.entries(err.errors).map(([field, e]) => [field, e.message]));
    return res.status(400).json({ error: 'Validation failed', details });
  }

  // A malformed id (e.g. /api/applications/abc) or a bad date/number value.
  if (err.name === 'CastError') {
    return res.status(400).json({ error: `Invalid value for ${err.path}` });
  }

  // Request body was not valid JSON.
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must be valid JSON' });
  }

  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server' });
}

function notFoundRoute(req, res) {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
}

module.exports = { errorHandler, notFoundRoute };
