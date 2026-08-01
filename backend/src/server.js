const http = require("http");
const { createApp } = require("./app");
const { env } = require("./config/env");
const { logger } = require("./utils/logger");
const { connectRedis, disconnectRedis } = require("./config/redis");
const { closeExportQueue } = require("./config/queue");
const { startExportWorker, stopExportWorker } = require("./workers/export.worker");

async function startServer() {
  const redisClient = await connectRedis();
  const app = createApp(redisClient);
  const server = http.createServer(app);

  startExportWorker();

  server.listen(env.PORT, () => {
    logger.info({ port: env.PORT }, `Server running on http://localhost:${env.PORT}`);
  });

  async function shutdown(signal) {
    logger.info({ signal }, "Shutdown signal received — draining...");
    server.close(async () => {
      try {
        await stopExportWorker();
        await closeExportQueue();
        await disconnectRedis();
        logger.info("Graceful shutdown complete");
        process.exit(0);
      } catch (err) {
        logger.error({ err: err?.message }, "Error during shutdown");
        process.exit(1);
      }
    });

    // Force exit if drain takes too long
    setTimeout(() => { logger.error("Shutdown timeout — forcing exit"); process.exit(1); }, 10_000).unref();
  }

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));

  return server;
}

if (require.main === module) {
  startServer().catch((err) => {
    // eslint-disable-next-line no-console
    console.error("Fatal startup error:", err);
    process.exit(1);
  });
}

module.exports = { startServer };
