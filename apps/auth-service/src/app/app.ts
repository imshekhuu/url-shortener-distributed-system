import express from "express";
import type { ErrorRequestHandler, Express, Request, Response } from "express";
import morgan from "morgan";
import { requestLogger, serviceInstanceId } from "@url-shortener-distributed-system/shared";
import routes from "../routes/index.js";

const app: Express = express();

app.set("trust proxy", 1);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger("auth-service"));
app.use(morgan("combined"));

// Health check
app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    service: "auth-service",
    instance: serviceInstanceId,
  });
});

app.use("/api", routes);
app.use("/api/v1", routes);

// Global error handler
const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  console.error("Error:", error);

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};

app.use(errorHandler);

export default app;
