import { randomUUID } from "node:crypto";
import type { Request, Response } from "express";
import { redis } from "@url-shortener-distributed-system/rate-limiter";
import { producer } from "../config/kafka.js";
import { getDatabase } from "../database.js";

async function redirectShortUrl(req: Request, res: Response) {
  const { shortCode } = req.params;
  if (typeof shortCode !== "string" || !shortCode) {
    return res.status(400).json({ message: "Short code is required" });
  }

  try {
    let originalUrl = await redis.get(`url:${shortCode}`);
    if (!originalUrl) {
      const result = await getDatabase().query<{ full_url: string }>(
        "SELECT full_url FROM short_urls WHERE short_code = $1",
        [shortCode],
      );
      if (!result.rows[0]) {
        return res.status(404).json({ message: "URL not found" });
      }

      originalUrl = result.rows[0].full_url;
      await redis.set(`url:${shortCode}`, originalUrl, "EX", 3600);
    }

    await producer.send({
      topic: "click-events",
      messages: [
        {
          key: shortCode,
          value: JSON.stringify({
            eventId: randomUUID(),
            shortCode,
            clickedAt: new Date().toISOString(),
            referer: req.get("Referer") || null,
            userAgent: req.get("User-Agent") || null,
          }),
        },
      ],
    });

    return res.redirect(originalUrl);
  } catch (error) {
    console.error("Error redirecting short URL:", error);
    return res.status(500).json({ message: "Failed to redirect short URL" });
  }
}

export { redirectShortUrl };
