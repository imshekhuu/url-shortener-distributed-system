import express from "express";
import type { Router } from "express";
import {
  rateLimiter,
  redis,
} from "@url-shortener-distributed-system/rate-limiter";
import {
  createShortUrlWithUser,
  createShortUrlwithoutUser,
} from "../controller/shortUrlController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const routes: Router = express.Router();
const shortUrlRateLimit = rateLimiter(redis, {
  windowSeconds: Number(process.env.RATE_LIMIT_WINDOW_SECONDS ?? 60),
  maxRequests: Number(process.env.SHORT_URL_RATE_LIMIT_MAX_REQUESTS ?? 30),
  keyPrefix: "short-url",
});

routes.post(
  "/createUrlWithoutUser",
  shortUrlRateLimit,
  createShortUrlwithoutUser,
);
routes.post(
  "/createUrlwithUser",
  authMiddleware,
  shortUrlRateLimit,
  createShortUrlWithUser,
);

export default routes;
