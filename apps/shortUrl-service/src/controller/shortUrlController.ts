import type { Request, Response } from "express";
import { validateUrl } from "@url-shortener-distributed-system/shared";
import { createShortUrl } from "../repository/shortUrlRepository.js";

async function create(req: Request, res: Response, allowCustomCode: boolean) {
  const { fullUrl, customCode } = req.body as {
    fullUrl?: unknown;
    customCode?: unknown;
  };

  if (typeof fullUrl !== "string" || !fullUrl.trim()) {
    return res.status(400).json({ message: "No data provided" });
  }
  if (!(await validateUrl(fullUrl))) {
    return res.status(400).json({ message: "Invalid URL" });
  }
  if (
    allowCustomCode &&
    customCode !== undefined &&
    (typeof customCode !== "string" ||
      !/^[A-Za-z0-9_-]{1,32}$/.test(customCode))
  ) {
    return res.status(400).json({ message: "Invalid custom short code" });
  }

  try {
    const requestedCode =
      allowCustomCode && typeof customCode === "string" ? customCode : undefined;
    const result = await createShortUrl(
      fullUrl.trim(),
      requestedCode,
    );
    return res.status(200).json(result);
  } catch (error) {
    console.error("Error creating short URL:", error);
    if (
      error instanceof Error &&
      error.message === "Custom short URL code is already taken"
    ) {
      return res.status(409).json({ message: error.message });
    }
    return res.status(500).json({ message: "Failed to create short URL" });
  }
}

function createShortUrlwithoutUser(req: Request, res: Response) {
  return create(req, res, false);
}

function createShortUrlWithUser(req: Request, res: Response) {
  return create(req, res, true);
}

export { createShortUrlwithoutUser, createShortUrlWithUser };
