import "dotenv/config";
import { hostname } from "node:os";
import { Kafka } from "kafkajs";
import { connectPostgres } from "@url-shortener-distributed-system/shared";

interface ClickEvent {
  eventId: string;
  shortCode: string;
  clickedAt: string;
  referer: string | null;
  userAgent: string | null;
}

const kafka = new Kafka({
  clientId: "url-click-consumer",
  brokers: [process.env.KAFKA_BROKER || "localhost:9092"],
});
const consumer = kafka.consumer({
  groupId: process.env.KAFKA_CONSUMER_GROUP || "url-shortener-clicks",
});
const instanceId = process.env.HOSTNAME || hostname();
let databasePool: Awaited<ReturnType<typeof connectPostgres>> | undefined;

async function processClickEvent(
  pool: Awaited<ReturnType<typeof connectPostgres>>,
  event: ClickEvent,
): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const inserted = await client.query(
      `INSERT INTO click_events (event_id, short_code, clicked_at, referer, user_agent)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (event_id) DO NOTHING
       RETURNING event_id`,
      [event.eventId, event.shortCode, event.clickedAt, event.referer, event.userAgent],
    );

    if ((inserted.rowCount ?? 0) > 0) {
      await client.query(
        "UPDATE short_urls SET clicks = clicks + 1, updated_at = NOW() WHERE short_code = $1",
        [event.shortCode],
      );
      await client.query(
        `INSERT INTO url_stats (short_code, total_clicks, updated_at)
         VALUES ($1, 1, NOW())
         ON CONFLICT (short_code) DO UPDATE
         SET total_clicks = url_stats.total_clicks + 1, updated_at = NOW()`,
        [event.shortCode],
      );
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function startConsumer() {
  try {
    const pool = await connectPostgres();
    databasePool = pool;
    await consumer.connect();
    const admin = kafka.admin();
    await admin.connect();
    await admin.createTopics({
      waitForLeaders: true,
      topics: [
        {
          topic: "click-events",
          numPartitions: 4,
          replicationFactor: 1,
        },
      ],
    });
    const metadata = await admin.fetchTopicMetadata({
      topics: ["click-events"],
    });
    const partitionCount = metadata.topics[0]?.partitions.length ?? 0;
    if (partitionCount < 4) {
      await admin.createPartitions({
        topicPartitions: [{ topic: "click-events", count: 4 }],
      });
    }
    await admin.disconnect();
    await consumer.subscribe({ topic: "click-events", fromBeginning: false });
    await consumer.run({
      eachMessage: async ({ message }) => {
        if (!message.value) {
          throw new Error("Kafka message has no value");
        }

        const event = JSON.parse(message.value.toString()) as ClickEvent;
        if (
          typeof event.eventId !== "string" ||
          typeof event.shortCode !== "string" ||
          typeof event.clickedAt !== "string"
        ) {
          throw new Error("Kafka message is not a valid click event");
        }
        await processClickEvent(pool, event);
        console.info(
          JSON.stringify({
            event: "click_processed",
            service: "click-consumer",
            instance: instanceId,
            shortCode: event.shortCode,
            eventId: event.eventId,
          }),
        );
      },
    });
    console.log(
      JSON.stringify({
        event: "service_started",
        service: "click-consumer",
        instance: instanceId,
      }),
    );
  } catch (error) {
    await Promise.allSettled([
      consumer.disconnect(),
      databasePool?.end() ?? Promise.resolve(),
    ]);
    databasePool = undefined;
    console.error("Failed to start click consumer:", error);
    process.exitCode = 1;
  }
}

async function shutdown() {
  await Promise.allSettled([
    consumer.disconnect(),
    databasePool?.end() ?? Promise.resolve(),
  ]);
  databasePool = undefined;
  console.log("Click event consumer stopped");
}

process.on("SIGINT", () => void shutdown());
process.on("SIGTERM", () => void shutdown());

void startConsumer();
