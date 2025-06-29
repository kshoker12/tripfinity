const fs = require('fs');
const path = require('path');
const User = require('../src/models/User');
const Trip = require('../src/models/Trip');

async function insertUsers() {
  await User.deleteMany({});
  console.log('🗑️  Cleared users collection');

  const raw = fs.readFileSync(path.join(__dirname, '../data/users.json'), 'utf-8');
  const users = JSON.parse(raw);

  const inserted = await User.insertMany(users);
  console.log(`✅ Inserted ${inserted.length} users`);
}

async function insertTrips() {
  await Trip.deleteMany({});
  console.log('🗑️  Cleared trips collection');

  const raw = fs.readFileSync(path.join(__dirname, '../data/trips.json'), 'utf-8');
  const trips = JSON.parse(raw);

  const inserted = await Trip.insertMany(trips);
  console.log(`✅ Inserted ${inserted.length} trips`);
}

module.exports = {
  insertUsers,
  insertTrips
};