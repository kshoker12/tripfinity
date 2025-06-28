const fs       = require('fs');
const path     = require('path');
const User     = require('../src/models/User');

export async function insertUsers() {
    await User.deleteMany({});
    console.log('🗑️  Cleared users collection');

    const raw   = fs.readFileSync(path.join(__dirname, '../data/users.json'), 'utf-8');
    const users = JSON.parse(raw);

    const inserted = await User.insertMany(users);
    console.log(`✅ Inserted ${inserted.length} users`);
}