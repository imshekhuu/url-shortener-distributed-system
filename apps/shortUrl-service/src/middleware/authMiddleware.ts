import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const authorization = req.header("Authorization");
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length)
    : undefined;
  const secret = process.env.ACCESS_TOKEN_SECRET;

  if (!token) {
    res.status(401).json({ message: "Unauthorized: Token missing" });
    return;
  }
  if (!secret) {
    res.status(503).json({ message: "Authentication is not configured" });
    return;
  }

  try {
    jwt.verify(token, secret);
    next();
  } catch {
    res.status(401).json({ message: "Unauthorized: Invalid or expired token" });
  }
}

export default authMiddleware;
