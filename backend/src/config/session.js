const session = require("express-session");
const { env } = require("./env");

function createSessionMiddleware(redisClient) {
  let store;
  if (redisClient) {
    const { RedisStore } = require("connect-redis");
    store = new RedisStore({
      client: redisClient,
      prefix: "email-agent:sess:",
      ttl: Math.floor(env.SESSION_TTL_MS / 1000),
    });
  } else if (env.IS_PROD) {
    throw new Error("Redis is required for production sessions. Set REDIS_URL.");
  }

  return session({
    name: "email_agent.sid",
    secret: env.SESSION_SECRET,
    resave: false,
    rolling: true,
    saveUninitialized: false,
    store,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: env.IS_PROD,
      maxAge: env.SESSION_TTL_MS,
    },
  });
}

module.exports = { createSessionMiddleware };
