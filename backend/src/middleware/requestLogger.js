const pinoHttp = require("pino-http");
const { logger } = require("../utils/logger");

const requestLogger = pinoHttp({
  logger,
  customProps: (req, res) => ({
    requestId: req.requestId,
    route: req.originalUrl,
    method: req.method,
    statusCode: res.statusCode,
  }),
});

module.exports = { requestLogger };
