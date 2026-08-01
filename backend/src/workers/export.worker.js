const { Worker } = require("bullmq");
const { getBullMQConnection, EXPORT_QUEUE_NAME } = require("../config/queue");
const { authService } = require("../services/auth.service");
const { gmailService } = require("../services/gmail.service");
const { geminiService } = require("../services/gemini.service");
const { exportService } = require("../services/export.service");
const { storeJobResult } = require("../services/queue.service");
const { logger } = require("../utils/logger");
const metrics = require("../utils/metrics");

let worker = null;

async function processExportJob(job) {
  const { refreshToken, userEmail, after, before, max, cacheKey } = job.data;
  logger.info({ jobId: job.id, userEmail }, "Processing export job");
  metrics.activeExportJobs.inc();

  try {
    // Exchange the stored refresh token for a fresh access token at job execution time.
    // This ensures the token is always valid regardless of how long the job was queued.
    await job.updateProgress(5);
    const accessToken = await authService.getAccessTokenFromRefreshToken(refreshToken);

    await job.updateProgress(10);
    const { emails } = await gmailService.fetchEmails(accessToken, { maxResults: max, after, before });

    await job.updateProgress(50);
    const { emails: processed } = await geminiService.processEmails(emails);

    await job.updateProgress(80);
    const buffer = await exportService.buildDocxBuffer(processed);

    await storeJobResult(job.id, cacheKey, buffer, userEmail);
    await job.updateProgress(100);

    logger.info({ jobId: job.id, emailCount: processed.length }, "Export job completed");
    return { emailCount: processed.length };
  } finally {
    metrics.activeExportJobs.dec();
  }
}

function startExportWorker() {
  const connection = getBullMQConnection();
  if (!connection) {
    logger.warn("BullMQ connection not available — export worker not started");
    return null;
  }

  worker = new Worker(EXPORT_QUEUE_NAME, processExportJob, {
    connection,
    concurrency: 2,
  });

  worker.on("completed", (job) => {
    logger.info({ jobId: job.id }, "Export worker: job completed");
  });

  worker.on("failed", (job, err) => {
    logger.error({ jobId: job?.id, err: err?.message }, "Export worker: job failed");
    metrics.exportJobsQueued.inc({ status: "failed" });
  });

  logger.info("Export worker started");
  return worker;
}

async function stopExportWorker() {
  if (worker) {
    await worker.close().catch(() => {});
    worker = null;
  }
}

module.exports = { startExportWorker, stopExportWorker };
