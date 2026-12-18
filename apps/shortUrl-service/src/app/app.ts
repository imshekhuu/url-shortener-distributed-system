import express from "express";
import type { ErrorRequestHandler, Express } from "express";
import morgan from "morgan";
import { requestLogger, serviceInstanceId } from "@url-shortener-distributed-system/shared";
import routes from "../routes/index.js";

const app: Express = express();

app.set("trust proxy", 1);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger("short-url-service"));
app.use(morgan("combined"));

app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    service: "short-url-service",
    instance: serviceInstanceId,
  });
});

app.use("/api/url", routes);
app.use("/api/v1/url", routes);

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  console.error("Short URL service error:", error);
  res.status(500).json({ success: false, message: "Internal server error" });
};

app.use(errorHandler);

export default app;
