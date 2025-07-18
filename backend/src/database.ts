import mongoose from 'mongoose';

// Make mongoose schema validator acknowledge empty string for required fields
mongoose.Schema.Types.String.checkRequired((value) => typeof value === "string");

export async function connectDB() {
	const uri = process.env.MONGODB_URI;
	if (!uri) {
		throw new Error('Missing MONGODB_URI in .env');
	}
	await mongoose.connect(uri);
	console.log('✅ MongoDB connected');
}

export async function disconnectDB() {
	await mongoose.disconnect();
	console.log('⛓️‍💥 MongoDB disconnected');
}
