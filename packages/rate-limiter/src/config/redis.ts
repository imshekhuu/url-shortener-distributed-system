import { Redis } from "ioredis";

const connectionOptions = {
  maxRetriesPerRequest: 2,
  enableReadyCheck: true,
};

export const redis = process.env.REDIS_URL
  ? new Redis(process.env.REDIS_URL, connectionOptions)
  : new Redis({
      ...connectionOptions,
      host: process.env.REDIS_HOST || "localhost",
      port: Number(process.env.REDIS_PORT) || 6379,
    });

redis.on("connect", () => {
  console.log("Redis connected");
});

redis.on("error", (err: Error) => {
  console.error("Redis error:", err);
});