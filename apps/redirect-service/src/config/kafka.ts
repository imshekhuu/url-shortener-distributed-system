import { Kafka } from "kafkajs";

const kafka = new Kafka({
  clientId: "url-redirect-service",
  brokers: [process.env.KAFKA_BROKER || "localhost:9092"],
});
const producer = kafka.producer({ allowAutoTopicCreation: true });

export { kafka, producer };
