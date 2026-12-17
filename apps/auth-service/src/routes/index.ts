import express from "express";
import type { Router } from "express";
import authRouter from "./v1/authRoute.js";

const router: Router = express.Router();

// Mount routes
router.use("/auth", authRouter);

export default router;