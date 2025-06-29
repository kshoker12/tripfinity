import User from "../schemas/User";
import Trip from "../schemas/Trip";

import * as users from "../../data/users.json";
import * as trips from "../../data/trips.json";

async function insertUsers() {
    await User.deleteMany({});
    console.log("🗑️  Cleared users collection");

    const inserted = await User.insertMany(users);
    console.log(`✅ Inserted ${inserted.length} users`);
}

async function insertTrips() {
    await Trip.deleteMany({});
    console.log("🗑️  Cleared trips collection");

    const inserted = await Trip.insertMany(trips);
    console.log(`✅ Inserted ${inserted.length} trips`);
}

export {
    insertUsers,
    insertTrips,
};
