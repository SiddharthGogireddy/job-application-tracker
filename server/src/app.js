const express = require('express');
const cors = require('cors');
const applicationRoutes = require('./routes/applicationRoutes');
const { errorHandler, notFoundRoute } = require('./middleware/errorHandler');

// The app is built separately from server.js so tests can use it without opening a port.
function createApp() {
  const app = express();

  app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api/applications', applicationRoutes);

  app.use(notFoundRoute);
  app.use(errorHandler);
  return app;
}

module.exports = createApp;
