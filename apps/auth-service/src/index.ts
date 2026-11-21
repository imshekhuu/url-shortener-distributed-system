import app from "./app/app.js";
import settings from "./config/settingConfig.js";

const PORT = settings.SERVER.PORT || 3001;

app.listen(PORT, () => {
  try {
    console.log(`Auth Service is running on port ${PORT}`);
  } catch (error) {
    console.error("Error starting the server:", error);
  }
});
