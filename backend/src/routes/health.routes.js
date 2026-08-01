const express = require("express");
const { getRedisClient } = require("../config/redis");
const { healthRateLimiter } = require("../middleware/rateLimiter");

const router = express.Router();

/**
 * @openapi
 * /health:
 *   get:
 *     summary: Liveness probe
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service is up
 */
router.get("/health", healthRateLimiter, (_req, res) => {
  res.json({ ok: true, service: "email-checker", timestamp: new Date().toISOString() });
});

/**
 * @openapi
 * /health/ready:
 *   get:
 *     summary: Readiness probe — checks Redis connectivity
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Ready
 *       503:
 *         description: Not ready
 */
router.get("/health/ready", healthRateLimiter, async (_req, res) => {
  const redis = getRedisClient();
  let redisOk = false;
  if (redis) {
    try {
      const pong = await redis.ping();
      redisOk = pong === "PONG";
    } catch (_err) {
      redisOk = false;
    }
  }
  const status = { ok: redisOk || !redis, redis: redis ? (redisOk ? "up" : "down") : "not_configured" };
  res.status(status.ok ? 200 : 503).json(status);
});

router.get("/version", (_req, res) => {
  res.json({ version: process.env.npm_package_version || "1.0.0" });
});

module.exports = { healthRoutes: router };
