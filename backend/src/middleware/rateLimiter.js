const rateLimit = require("express-rate-limit");
const { getRedisClient } = require("../config/redis");

/**
 * A rate-limit store that defers RedisStore creation until the first request.
 *
 * rate-limit-redis v4 calls SCRIPT LOAD in its constructor, so we cannot
 * instantiate it at module-load time (before connectRedis() runs). This wrapper
 * lazily creates the real RedisStore on first use, and falls back to "allow all"
 * when Redis is not configured (local dev without REDIS_URL).
 */
class LazyRedisStore {
  constructor(prefix) {
    this._prefix = `rl:${prefix}:`;
    this._store = null;
    this._windowMs = 0;
  }

  init(options) {
    this._windowMs = options.windowMs;
  }

  _getOrCreateStore() {
    if (this._store) return this._store;
    const client = getRedisClient();
    if (!client) return null; // Redis not configured — fall back to allow-all

    const { RedisStore } = require("rate-limit-redis");
    this._store = new RedisStore({
      sendCommand: (...args) => client.sendCommand(args),
      prefix: this._prefix,
    });
    // Propagate windowMs so the store can compute reset times correctly
    this._store.init({ windowMs: this._windowMs });
    return this._store;
  }

  async increment(key) {
    const store = this._getOrCreateStore();
    if (!store) {
      // No Redis (dev/test) — allow every request; counters are in-process only
      return { totalHits: 1, resetTime: new Date(Date.now() + this._windowMs) };
    }
    return store.increment(key);
  }

  async decrement(key) {
    const store = this._getOrCreateStore();
    if (store) await store.decrement(key).catch(() => {});
  }

  async resetKey(key) {
    const store = this._getOrCreateStore();
    if (store) await store.resetKey(key).catch(() => {});
  }
}

function makeKeyGenerator(prefix) {
  return (req) => {
    const identity = req.session?.userEmail || req.ip;
    return `${prefix}:${identity}`;
  };
}

/** Auth endpoints — tight limit, prevents brute force */
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: makeKeyGenerator("auth"),
  store: new LazyRedisStore("auth"),
  message: { code: "RATE_LIMIT_ERROR", message: "Too many authentication attempts." },
});

/** Email processing — expensive operation, user-scoped */
const processRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: makeKeyGenerator("process"),
  store: new LazyRedisStore("process"),
  message: { code: "RATE_LIMIT_ERROR", message: "Too many processing requests." },
});

/** Export — heavy, billed per file generated */
const exportRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: makeKeyGenerator("export"),
  store: new LazyRedisStore("export"),
  message: { code: "RATE_LIMIT_ERROR", message: "Export rate limit reached. Try again later." },
});

/** Health checks — relaxed, used by monitoring probes */
const healthRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  store: new LazyRedisStore("health"),
  message: { code: "RATE_LIMIT_ERROR", message: "Too many requests." },
});

/** General API fallback limit */
const generalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  store: new LazyRedisStore("general"),
  message: { code: "RATE_LIMIT_ERROR", message: "Too many requests." },
});

module.exports = {
  authRateLimiter,
  processRateLimiter,
  exportRateLimiter,
  healthRateLimiter,
  generalRateLimiter,
};
