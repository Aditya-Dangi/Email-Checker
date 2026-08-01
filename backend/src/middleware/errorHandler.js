const { HTTP_STATUS } = require("../utils/constants");
const { logger } = require("../utils/logger");
const { SAFE_CLIENT_MESSAGES } = require("../utils/errors");

function notFoundHandler(_req, res) {
  res.status(HTTP_STATUS.NOT_FOUND).json({
    code: "NOT_FOUND_ERROR",
    message: SAFE_CLIENT_MESSAGES.NOT_FOUND_ERROR,
  });
}

// Express 4 requires exactly four params for error middleware — keep `next` even if unused.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const status = err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  const code = err.code || "INTERNAL_SERVER_ERROR";

  logger.error(
    {
      requestId: req.requestId,
      err: {
        name: err.name,
        message: err.message,
        code,
        stack: process.env.NODE_ENV !== "production" ? err.stack : undefined,
      },
    },
    "Request failed",
  );

  const body = {
    code,
    message: SAFE_CLIENT_MESSAGES[code] || SAFE_CLIENT_MESSAGES.INTERNAL_SERVER_ERROR,
    requestId: req.requestId,
  };

  // Field-level details are safe to expose for validation errors only
  if (code === "VALIDATION_ERROR" && Array.isArray(err.details)) {
    body.details = err.details.map((issue) => ({
      field: Array.isArray(issue.path) ? issue.path.join(".") : String(issue.path || ""),
      message: issue.message,
    }));
  }

  res.status(status).json(body);
}

module.exports = { notFoundHandler, errorHandler };
