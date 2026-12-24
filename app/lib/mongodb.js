import mongoose from "mongoose";

let connectionPromise;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not configured");
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  if (mongoose.connection.readyState === 2 && !connectionPromise) {
    connectionPromise = mongoose.connection.asPromise().catch((error) => {
      connectionPromise = undefined;
      throw error;
    });
  }

  if (!connectionPromise || mongoose.connection.readyState === 0 || mongoose.connection.readyState === 3) {
    const configuredMaxPool = Number(process.env.MONGODB_MAX_POOL_SIZE);
    const maxPoolSize = Number.isFinite(configuredMaxPool)
      ? Math.min(100, Math.max(10, Math.floor(configuredMaxPool)))
      : 50;
    const configuredMinPool = Number(process.env.MONGODB_MIN_POOL_SIZE);
    const minPoolSize = Number.isFinite(configuredMinPool)
      ? Math.min(maxPoolSize, Math.max(0, Math.floor(configuredMinPool)))
      : Math.min(5, maxPoolSize);
    connectionPromise = mongoose.connect(uri, {
      maxPoolSize,
      minPoolSize,
      maxConnecting: 10,
      maxIdleTimeMS: 60_000,
      waitQueueTimeoutMS: 10_000,
      serverSelectionTimeoutMS: 10_000,
      connectTimeoutMS: 10_000,
      socketTimeoutMS: 45_000,
    }).catch((error) => {
      connectionPromise = undefined;
      throw error;
    });
  }

  await connectionPromise;
  return mongoose;
};

export default connectDB;
