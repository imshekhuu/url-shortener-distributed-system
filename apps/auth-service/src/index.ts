import "dotenv/config";
import mongoose from "mongoose";
import { redis } from "@url-shortener-distributed-system/rate-limiter";
import app from "./app/app.js";
import settings from "./config/settingConfig.js";

const PORT = settings.SERVER.PORT || 3001;

async function startServer() {
  try {
    await mongoose.connect(settings.MONGODB.mongoURI);
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Auth Service is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start auth service:", error);
    await Promise.allSettled([mongoose.disconnect(), redis.quit()]);
    process.exitCode = 1;
  }
}

async function shutdown() {
  await Promise.allSettled([mongoose.disconnect(), redis.quit()]);
  process.exit(0);
}

process.on("SIGINT", () => void shutdown());
process.on("SIGTERM", () => void shutdown());

void startServer();
