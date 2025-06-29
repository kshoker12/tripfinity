require('dotenv').config();
const mongoose = require('mongoose');
const { insertUsers, insertTrips } = require('./insertHelper');

async function seed() {
  try {
    const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
    console.log('Connecting to MongoDB with URI:', uri);

    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ Connected to MongoDB');

    await insertUsers();
    await insertTrips();

    await mongoose.disconnect();
    console.log('🚀 Seed complete. Disconnected.');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();