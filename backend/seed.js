require('dotenv').config();
const mongoose = require('mongoose');
const { Hub } = require('./models');

async function seed() {
  if (!process.env.MONGO_URI) throw new Error('Set MONGO_URI in .env.');
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  const hubs = [
    { name: 'Anand Central', city: 'Anand', pincode: '388001', isOperational: true },
    { name: 'Vadodara East', city: 'Vadodara', pincode: '390019', isOperational: true },
    { name: 'Ahmedabad North', city: 'Ahmedabad', pincode: '380005', isOperational: false },
  ];
  for (const hub of hubs) {
    await Hub.updateOne({ name: hub.name, pincode: hub.pincode }, { $setOnInsert: hub }, { upsert: true, runValidators: true });
  }
  console.log('Three hubs available.');
}

seed().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
