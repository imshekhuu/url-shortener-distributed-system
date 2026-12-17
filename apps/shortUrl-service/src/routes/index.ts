import express from "express";
import type { Router } from "express";
import {
  createShortUrlWithUser,
  createShortUrlwithoutUser,
} from "../controller/shortUrlController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const routes: Router = express.Router();

routes.post("/createUrlWithoutUser", createShortUrlwithoutUser);
routes.post("/createUrlwithUser", authMiddleware, createShortUrlWithUser);

export default routes;
