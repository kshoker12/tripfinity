import mongoose from "mongoose";
import { insertUsers, insertTrips } from "./insertHelper";

import dotenv from "dotenv";
dotenv.config();

async function seed() {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        console.error("Missing MONGODB_URI in .env");
        process.exit(1);
    }
    try {
        await mongoose.connect(uri);
        console.log("✅ Connected to MongoDB");

        // await insertUsers();
        // await insertTrips();

        await mongoose.disconnect();
        console.log("🚀 Seed complete. Disconnected.");
    } catch (error) {
        console.error("Seed error:", error);
        process.exit(1);
    }
}

seed();
