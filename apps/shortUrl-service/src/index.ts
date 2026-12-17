import "dotenv/config";
import app from "./app/app.js";
import { connectDatabase, disconnectDatabase } from "./database.js";

const port = Number(process.env.PORT) || 3002;

async function startServer() {
  try {
    await connectDatabase();
    app.listen(port, "0.0.0.0", () => {
      console.log(`Short URL service is running on port ${port}`);
    });
  } catch (error) {
    console.error("Failed to start short URL service:", error);
    process.exitCode = 1;
  }
}

async function shutdown() {
  await disconnectDatabase();
  process.exit(0);
}

process.on("SIGINT", () => void shutdown());
process.on("SIGTERM", () => void shutdown());

void startServer();