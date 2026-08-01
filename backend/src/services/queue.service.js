const { getExportQueue } = require("../config/queue");
const { getRedisClient } = require("../config/redis");
const { env } = require("../config/env");
const { logger } = require("../utils/logger");
const metrics = require("../utils/metrics");
const { AuthenticationError } = require("../utils/errors");

const RESULT_PREFIX = "export:result:";
const OWNER_PREFIX = "export:owner:";
const CACHE_PREFIX = "export:cache:";

function buildCacheKey(userEmail, after, before, max) {
  return `${CACHE_PREFIX}${userEmail}:${after || ""}:${before || ""}:${max || 500}`;
}

async function enqueueExportJob({ refreshToken, userEmail, after, before, max }) {
  const queue = getExportQueue();
  if (!queue) {
    throw new Error("Export queue unavailable — Redis not configured");
  }

  if (!refreshToken) {
    throw new AuthenticationError("A refresh token is required to queue an export job. Please re-authenticate.");
  }

  const cacheKey = buildCacheKey(userEmail, after, before, max);
  const redis = getRedisClient();

  if (redis) {
    const cached = await redis.get(cacheKey);
    if (cached) {
      logger.info({ cacheKey }, "Export cache hit — returning cached jobId");
      return { jobId: JSON.parse(cached).jobId, cached: true };
    }
  }

  // Store refreshToken (server-side credential) in the job payload, NOT the short-lived accessToken
  const job = await queue.add("export", { refreshToken, userEmail, after, before, max, cacheKey });
  metrics.exportJobsQueued.inc({ status: "queued" });
  logger.info({ jobId: job.id, userEmail }, "Export job queued");
  return { jobId: job.id, cached: false };
}

async function getJobStatus(jobId, requesterEmail) {
  const queue = getExportQueue();
  if (!queue) return null;

  const job = await queue.getJob(jobId);
  if (!job) return null;

  // Enforce ownership — return null (treated as 404) to prevent ID enumeration
  if (job.data.userEmail !== requesterEmail) return null;

  const state = await job.getState();
  return {
    jobId,
    status: state,
    progress: job.progress,
    createdAt: new Date(job.timestamp).toISOString(),
    completedAt: job.finishedOn ? new Date(job.finishedOn).toISOString() : null,
    failedReason: state === "failed" ? "Export processing failed." : undefined,
  };
}

async function storeJobResult(jobId, cacheKey, buffer, userEmail) {
  const redis = getRedisClient();
  if (!redis) return;

  const resultKey = `${RESULT_PREFIX}${jobId}`;
  const ttl = env.EXPORT_JOB_TTL_SECONDS;

  // Pipeline: store result + ownership atomically with the same TTL
  const pipeline = redis.multi();
  pipeline.setEx(resultKey, ttl, buffer.toString("base64"));
  pipeline.setEx(`${OWNER_PREFIX}${jobId}`, ttl, userEmail);
  if (cacheKey) {
    pipeline.setEx(cacheKey, env.CACHE_TTL_SECONDS, JSON.stringify({ jobId }));
  }
  await pipeline.exec();
}

async function getJobResult(jobId, requesterEmail) {
  const redis = getRedisClient();
  if (!redis) return null;

  // Verify ownership before returning the file.
  // Uses a separate ownership key so it survives BullMQ job removal after completion.
  const owner = await redis.get(`${OWNER_PREFIX}${jobId}`);
  if (!owner || owner !== requesterEmail) return null;

  const data = await redis.get(`${RESULT_PREFIX}${jobId}`);
  if (!data) return null;
  return Buffer.from(data, "base64");
}

module.exports = { enqueueExportJob, getJobStatus, storeJobResult, getJobResult };
