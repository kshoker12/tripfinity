import mongoose from "mongoose";

const uri = process.env.MONGODB_URI;

export async function connectDB() {
    if (!uri) {
        throw new Error("Missing MONGODB_URI in .env");
    }
    await mongoose.connect(uri);
    console.log("✅ MongoDB connected");
}

export async function disconnectDB() {
    await mongoose.disconnect();
    console.log("⛓️‍💥 MongoDB disconnected");
}
