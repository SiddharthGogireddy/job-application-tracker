// Runs the API against a temporary in-memory MongoDB, for trying the app
// without installing MongoDB. Data is lost when the server stops.
require('dotenv').config();
const { MongoMemoryServer } = require('mongodb-memory-server');
const start = require('./server');

(async () => {
  const mongo = await MongoMemoryServer.create();
  console.log('Started in-memory MongoDB (data is not saved)');
  await start(mongo.getUri('job-tracker'));
})().catch((err) => {
  console.error('Failed to start:', err.message);
  process.exit(1);
});
