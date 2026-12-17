import generateShortUrl from "@url-shortener-distributed-system/utils";
import { getDatabase } from "../database.js";

interface ShortUrlResult {
  message: string;
  shortUrl: string;
}

async function createShortUrl(
  fullUrl: string,
  customCode?: string,
): Promise<ShortUrlResult> {
  const pool = getDatabase();
  const existing = await pool.query<{ short_code: string }>(
    "SELECT short_code FROM short_urls WHERE full_url = $1",
    [fullUrl],
  );

  if (existing.rows[0]) {
    return {
      message: "Short URL already exists",
      shortUrl: existing.rows[0].short_code,
    };
  }

  const attempts = customCode ? 1 : 5;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const shortCode = customCode || (await generateShortUrl(6));
    const inserted = await pool.query<{ short_code: string }>(
      `INSERT INTO short_urls (full_url, short_code)
       VALUES ($1, $2)
       ON CONFLICT DO NOTHING
       RETURNING short_code`,
      [fullUrl, shortCode],
    );

    if (inserted.rows[0]) {
      return {
        message: "Short URL created successfully",
        shortUrl: inserted.rows[0].short_code,
      };
    }

    const existingUrl = await pool.query<{ short_code: string }>(
      "SELECT short_code FROM short_urls WHERE full_url = $1",
      [fullUrl],
    );
    if (existingUrl.rows[0]) {
      return {
        message: "Short URL already exists",
        shortUrl: existingUrl.rows[0].short_code,
      };
    }
    if (customCode) {
      throw new Error("Custom short URL code is already taken");
    }
  }

  throw new Error("Failed to generate a unique short URL code");
}

export { createShortUrl };
