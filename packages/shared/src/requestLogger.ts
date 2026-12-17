import { hostname } from "node:os";
import type { RequestHandler } from "express";

export const serviceInstanceId = process.env.HOSTNAME || hostname();

export function requestLogger(serviceName: string): RequestHandler {
  return (req, res, next) => {
    const startedAt = Date.now();

    res.setHeader("X-Service-Name", serviceName);
    res.setHeader("X-Service-Instance", serviceInstanceId);
    res.on("finish", () => {
      console.info(
        JSON.stringify({
          event: "http_request",
          service: serviceName,
          instance: serviceInstanceId,
          method: req.method,
          path: req.path,
          status: res.statusCode,
          durationMs: Date.now() - startedAt,
        }),
      );
    });

    next();
  };
}
