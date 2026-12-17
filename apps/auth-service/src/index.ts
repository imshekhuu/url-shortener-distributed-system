import "dotenv/config";
import mongoose from "mongoose";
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
    process.exitCode = 1;
  }
}

void startServer();
