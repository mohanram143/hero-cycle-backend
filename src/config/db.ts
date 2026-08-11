import mongoose from "mongoose";

// Fail fast instead of silently queueing queries for up to 10s (Mongoose's
// default buffering behaviour) when the DB isn't connected yet. Combined
// with the `requireDbConnection` middleware, this turns a 10-second hang
// + raw driver error into an instant, readable 503.
mongoose.set("bufferCommands", false);

export const connectDB = async (): Promise<void> => {
  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/hero-cycles";
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 20000,
    });
    console.log(`[db] MongoDB connected: ${mongoose.connection.host}`);
  } catch (err) {
    console.error("[db] MongoDB connection failed:", (err as Error).message);
    console.error(
      "[db] The API will keep running and retry in the background, but data routes will return a clear 503 until MongoDB is reachable."
    );
  }

  mongoose.connection.on("error", (err) => {
    console.error("[db] MongoDB connection error:", err.message);
  });
  mongoose.connection.on("disconnected", () => {
    console.warn("[db] MongoDB disconnected — will attempt to reconnect automatically.");
  });
  mongoose.connection.on("reconnected", () => {
    console.log("[db] MongoDB reconnected.");
  });
};

export const isDbConnected = (): boolean => mongoose.connection.readyState === 1;
