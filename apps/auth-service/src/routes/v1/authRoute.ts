import express from "express";
import type { Router } from "express";
import {
  rateLimiter,
  redis,
} from "@url-shortener-distributed-system/rate-limiter";
import {
  registerUserWithoutOauth,
  loginUser,
} from "../../controllers/userController.js";

const authRouter: Router = express.Router();
const authRateLimit = rateLimiter(redis, {
  windowSeconds: Number(process.env.RATE_LIMIT_WINDOW_SECONDS ?? 60),
  maxRequests: Number(process.env.AUTH_RATE_LIMIT_MAX_REQUESTS ?? 10),
  keyPrefix: "auth",
});

authRouter.post("/register", authRateLimit, registerUserWithoutOauth);
authRouter.post("/login", authRateLimit, loginUser);

export default authRouter;
