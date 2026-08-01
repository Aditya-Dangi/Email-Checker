const { createClient } = require("redis");
const { env } = require("./env");

let client = null;

async function connectRedis() {
  if (client && client.isReady) return client;

  if (!env.REDIS_URL) {
    return null;
  }

  client = createClient({ url: env.REDIS_URL });

  client.on("error", (err) => {
    // Use process.stderr directly — cannot import logger here (circular dep risk)
    // eslint-disable-next-line no-console
    console.error("[redis] client error:", err.message);
  });

  await client.connect();
  return client;
}

function getRedisClient() {
  return client;
}

async function disconnectRedis() {
  if (client) {
    await client.quit().catch(() => {});
    client = null;
  }
}

module.exports = { connectRedis, getRedisClient, disconnectRedis };
