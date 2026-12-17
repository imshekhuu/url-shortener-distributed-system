import express from "express";
import type { ErrorRequestHandler, Express } from "express";
import morgan from "morgan";
import { requestLogger, serviceInstanceId } from "@url-shortener-distributed-system/shared";
import { redirectShortUrl } from "../controller/redirectController.js";

const app: Express = express();

app.use(requestLogger("redirect-service"));
app.use(morgan("combined"));
app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    service: "redirect-service",
    instance: serviceInstanceId,
  });
});
app.get("/:shortCode", redirectShortUrl);

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  console.error("Redirect service error:", error);
  res.status(500).json({ success: false, message: "Internal server error" });
};

app.use(errorHandler);

export default app;
