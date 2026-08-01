const pino = require("pino");

const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "req.body.accessToken",
      "req.body.refreshToken",
      "req.body.client_secret",
    ],
    censor: "[REDACTED]",
  },
});

module.exports = { logger };
