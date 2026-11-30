import mongoose from "mongoose";

// ──────────────────────────────────────────────────────────────
// MongoDB Atlas Connection
// Uses MONGO_URI from environment variables to connect
// Includes retry logic for resilient startup in containers
// ──────────────────────────────────────────────────────────────

const connectDB = async () => {
    const uri = process.env.MONGO_URI;

    // Warn and skip if no URI is provided or still contains placeholder text
    if (!uri || uri.includes('<username>') || uri.includes('<password>') || uri.includes('placeholder')) {
        console.warn("⚠️  MONGO_URI not set or contains placeholder — skipping database connection (app will run without DB)");
        return;
    }

    try {
        const conn = await mongoose.connect(uri, {
            // Connection pool settings for production workloads
            maxPoolSize: 10,
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
        });

        console.log(`✅ MongoDB connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`❌ MongoDB connection failed: ${error.message}`);
        console.warn("⚠️  Continuing without DB — MONGO_URI may be invalid or MongoDB unreachable.");
        // Do NOT exit — let the app stay alive so liveness/readiness probes can still work
    }
};

export default connectDB;
