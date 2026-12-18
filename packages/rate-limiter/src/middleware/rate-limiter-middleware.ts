import type { NextFunction, Request, Response } from "express";

import type { RateLimitOptions, RedisClient } from "../types/index.js";

type RequestWithUser = Request & { user?: { id?: string | number } };

const incrementScript = `
  local count = redis.call("INCR", KEYS[1])

  if count == 1 then
    redis.call("EXPIRE", KEYS[1], ARGV[1])
  end

  local ttl = redis.call("TTL", KEYS[1])

  if ttl < 0 then
    redis.call("EXPIRE", KEYS[1], ARGV[1])
    ttl = redis.call("TTL", KEYS[1])
  end

  return { count, ttl }
`;

export const rateLimiter = (redis: RedisClient, options: RateLimitOptions) => {
  if (!Number.isSafeInteger(options.windowSeconds) || options.windowSeconds <= 0) {
    throw new RangeError("windowSeconds must be a positive integer");
  }

  if (!Number.isSafeInteger(options.maxRequests) || options.maxRequests <= 0) {
    throw new RangeError("maxRequests must be a positive integer");
  }

  if (!options.keyPrefix.trim()) {
    throw new TypeError("keyPrefix must not be empty");
  }

  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req as RequestWithUser).user?.id;

      const identifier = userId ? `user:${userId}` : `ip:${req.ip}`;

      const redisKey = `rate_limit:${options.keyPrefix}:${identifier}`;

      const result = (await redis.eval(
        incrementScript,
        1,
        redisKey,
        options.windowSeconds,
      )) as [number, number];

      const [requestCount, ttl] = result;
      const retryAfter = Math.max(1, ttl);
      const remaining = Math.max(0, options.maxRequests - requestCount);

      res.setHeader("X-RateLimit-Limit", options.maxRequests);

      res.setHeader("X-RateLimit-Remaining", remaining);

      res.setHeader(
        "X-RateLimit-Reset",
        Math.floor(Date.now() / 1000) + Math.max(0, ttl),
      );

      if (requestCount > options.maxRequests) {
        res.setHeader("Retry-After", retryAfter);

        return res.status(429).json({
          success: false,
          message: "Too many requests",
          retryAfter,
        });
      }

      next();
    } catch (error) {
      console.error("Rate limiter error:", error);
      next(error);
    }
  };
};
