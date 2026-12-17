import { connectPostgres } from "@url-shortener-distributed-system/shared";

type DatabasePool = Awaited<ReturnType<typeof connectPostgres>>;

let pool: DatabasePool | undefined;

async function connectDatabase(): Promise<void> {
  pool = await connectPostgres();
}

function getDatabase(): DatabasePool {
  if (!pool) {
    throw new Error("PostgreSQL connection pool is not available");
  }
  return pool;
}

async function disconnectDatabase(): Promise<void> {
  await pool?.end();
  pool = undefined;
}

export { connectDatabase, disconnectDatabase, getDatabase };
