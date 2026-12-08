require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { Customer, Hub, Parcel } = require('./models');
const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
require('./listeners/notificationListener');

const app = express();
app.use(requestLogger);
app.use(cors({ exposedHeaders: ['X-Cache'] }));
app.use(express.json());
app.use('/api/v1', require('./routes'));
app.use(notFound);
app.use(errorHandler);

async function start() {
  const { MONGO_URI, JWT_SECRET, PORT = 5000 } = process.env;
  if (!MONGO_URI || !JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET in .env.');
  await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  await Promise.all([Customer.init(), Hub.init(), Parcel.init()]);
  app.listen(PORT, () => console.log(`SwiftParcel API listening on port ${PORT}`));
}

start().catch(async error => {
  console.error(error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});
