const { Queue } = require("bullmq");
const { env } = require("./env");

const EXPORT_QUEUE_NAME = "email:export";

let exportQueue = null;

function getBullMQConnection() {
  if (!env.REDIS_URL) return null;
  try {
    const url = new URL(env.REDIS_URL);
    return {
      host: url.hostname,
      port: parseInt(url.port || "6379", 10),
      password: url.password || undefined,
    };
  } catch {
    return null;
  }
}

function getExportQueue() {
  if (exportQueue) return exportQueue;

  const connection = getBullMQConnection();
  if (!connection) return null;

  exportQueue = new Queue(EXPORT_QUEUE_NAME, {
    connection,
    defaultJobOptions: {
      removeOnComplete: 50,
      removeOnFail: 20,
      attempts: 2,
      backoff: { type: "exponential", delay: 500 },
    },
  });

  return exportQueue;
}

async function closeExportQueue() {
  if (exportQueue) {
    await exportQueue.close().catch(() => {});
    exportQueue = null;
  }
}

module.exports = { getExportQueue, closeExportQueue, getBullMQConnection, EXPORT_QUEUE_NAME };
