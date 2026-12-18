import "dotenv/config";
import app from "./app/app.js";
import { connectDatabase, disconnectDatabase } from "./database.js";
import { producer } from "./config/kafka.js";
import { redis } from "@url-shortener-distributed-system/rate-limiter";

const port = Number(process.env.PORT) || 3003;

async function startServer() {
  try {
    await connectDatabase();
    await producer.connect();
    app.listen(port, "0.0.0.0", () => {
      console.log(`Redirect service is running on port ${port}`);
    });
  } catch (error) {
    console.error("Failed to start redirect service:", error);
    await Promise.allSettled([
      disconnectDatabase(),
      producer.disconnect(),
      redis.quit(),
    ]);
    process.exitCode = 1;
  }
}

async function shutdown() {
  await Promise.allSettled([
    producer.disconnect(),
    redis.quit(),
    disconnectDatabase(),
  ]);
  process.exit(0);
}

process.on("SIGINT", () => void shutdown());
process.on("SIGTERM", () => void shutdown());

void startServer();
