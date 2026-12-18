import "dotenv/config";
import app from "./app/app.js";
import { connectDatabase, disconnectDatabase } from "./database.js";
import { redis } from "@url-shortener-distributed-system/rate-limiter";

const port = Number(process.env.PORT) || 3002;

async function startServer() {
  try {
    await connectDatabase();
    app.listen(port, "0.0.0.0", () => {
      console.log(`Short URL service is running on port ${port}`);
    });
  } catch (error) {
    console.error("Failed to start short URL service:", error);
    await Promise.allSettled([disconnectDatabase(), redis.quit()]);
    process.exitCode = 1;
  }
}

async function shutdown() {
  await Promise.allSettled([disconnectDatabase(), redis.quit()]);
  process.exit(0);
}

process.on("SIGINT", () => void shutdown());
process.on("SIGTERM", () => void shutdown());

void startServer();