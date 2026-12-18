require('dotenv').config();
const mongoose = require('mongoose');
const createApp = require('./app');

const PORT = process.env.PORT || 5000;

async function start(mongoUri = process.env.MONGODB_URI) {
  if (!mongoUri) {
    console.error('MONGODB_URI is not set. Copy .env.example to .env, or run "npm run dev:memory".');
    process.exit(1);
  }
  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB');

  createApp().listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
}

if (require.main === module) {
  start().catch((err) => {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  });
}

module.exports = start;
