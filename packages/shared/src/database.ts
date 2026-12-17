import pg from "pg";

const { Pool } = pg;

export async function connectPostgres() {
  const pool = new Pool({
    host: process.env.POSTGRES_HOST || "localhost",
    port: Number(process.env.POSTGRES_PORT) || 5432,
    database: process.env.POSTGRES_DB || process.env.POSTGRES_DATABASE || "url_shortener",
    user: process.env.POSTGRES_USER || "postgres",
    password: process.env.POSTGRES_PASSWORD || "password",
  });

  try {
    await pool.query("SELECT 1");
    await pool.query(`
      CREATE TABLE IF NOT EXISTS short_urls (
        id BIGSERIAL PRIMARY KEY,
        full_url TEXT NOT NULL UNIQUE,
        short_code VARCHAR(32) NOT NULL UNIQUE,
        clicks INTEGER NOT NULL DEFAULT 0 CHECK (clicks >= 0),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS click_events (
        event_id UUID PRIMARY KEY,
        short_code VARCHAR(32) NOT NULL REFERENCES short_urls(short_code),
        clicked_at TIMESTAMPTZ NOT NULL,
        referer TEXT,
        user_agent TEXT
      )
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS url_stats (
        short_code VARCHAR(32) PRIMARY KEY REFERENCES short_urls(short_code),
        total_clicks INTEGER NOT NULL DEFAULT 0 CHECK (total_clicks >= 0),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    return pool;
  } catch (error) {
    await pool.end();
    throw error;
  }
}
