require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");

const { env } = require("./config/env");
const { createSessionMiddleware } = require("./config/session");
const { authRoutes } = require("./routes/auth.routes");
const { gmailRoutes } = require("./routes/gmail.routes");
const { exportRoutes } = require("./routes/export.routes");
const { healthRoutes } = require("./routes/health.routes");
const { jobsRoutes } = require("./routes/jobs.routes");
const { requestContext } = require("./middleware/requestContext");
const { requestLogger } = require("./middleware/requestLogger");
const { generalRateLimiter } = require("./middleware/rateLimiter");
const { errorHandler, notFoundHandler } = require("./middleware/errorHandler");
const { buildSwaggerSpec } = require("./swagger");

function createApp(redisClient) {
  const app = express();

  app.set("trust proxy", 1);
  app.use(requestContext);
  app.use(requestLogger);
  app.use(
    helmet({
      crossOriginResourcePolicy: false,
    }),
  );
  app.use(compression());
  app.use(
    cors({
      origin: env.FRONTEND_ORIGIN,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(createSessionMiddleware(redisClient));

  app.use(generalRateLimiter);

  // Swagger UI
  const swaggerUi = require("swagger-ui-express");
  const spec = buildSwaggerSpec();
  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(spec));
  app.get("/api/docs.json", (_req, res) => res.json(spec));

  // Prometheus metrics endpoint (no auth — scrape from internal network)
  const { register } = require("./utils/metrics");
  app.get("/metrics", async (_req, res) => {
    try {
      res.set("Content-Type", register.contentType);
      res.end(await register.metrics());
    } catch (_err) {
      res.status(500).end();
    }
  });

  app.use(authRoutes);
  app.use(gmailRoutes);
  app.use(exportRoutes);
  app.use(jobsRoutes);
  app.use(healthRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
