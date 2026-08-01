const crypto = require("crypto");

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function requestContext(req, res, next) {
  const rawExternalId =
    req.header("x-request-id") || req.header("x-correlation-id");

  const externalRequestId =
    rawExternalId && UUID_REGEX.test(rawExternalId) ? rawExternalId : null;

  const internalRequestId = crypto.randomUUID();

  req.internalRequestId = internalRequestId;
  req.externalRequestId = externalRequestId;
  req.requestId = internalRequestId; // always internal ID in logs

  res.setHeader("x-request-id", internalRequestId);
  if (externalRequestId) {
    res.setHeader("x-correlation-id", externalRequestId);
  }

  const start = process.hrtime.bigint();
  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    req.log?.info(
      {
        requestId: internalRequestId,
        externalRequestId,
        durationMs,
        method: req.method,
        path: req.originalUrl,
        statusCode: res.statusCode,
      },
      "HTTP request completed",
    );
  });

  next();
}

module.exports = { requestContext };
