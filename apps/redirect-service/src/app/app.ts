import express from "express";
import type { ErrorRequestHandler, Express } from "express";
import morgan from "morgan";
import { requestLogger, serviceInstanceId } from "@url-shortener-distributed-system/shared";
import {
  rateLimiter,
  redis,
} from "@url-shortener-distributed-system/rate-limiter";
import { redirectShortUrl } from "../controller/redirectController.js";

const app: Express = express();
const redirectRateLimit = rateLimiter(redis, {
  windowSeconds: Number(process.env.RATE_LIMIT_WINDOW_SECONDS ?? 60),
  maxRequests: Number(process.env.REDIRECT_RATE_LIMIT_MAX_REQUESTS ?? 120),
  keyPrefix: "redirect",
});

app.set("trust proxy", 1);
app.use(requestLogger("redirect-service"));
app.use(morgan("combined"));
app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    service: "redirect-service",
    instance: serviceInstanceId,
  });
});
app.get("/:shortCode", redirectRateLimit, redirectShortUrl);

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  console.error("Redirect service error:", error);
  res.status(500).json({ success: false, message: "Internal server error" });
};

app.use(errorHandler);

export default app;
