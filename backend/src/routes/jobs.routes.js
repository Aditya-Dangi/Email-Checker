const express = require("express");
const { jobsController } = require("../controllers/jobs.controller");
const { requireAuth } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const { processQuerySchema, jobIdParamSchema } = require("../schemas/request.schema");
const { processRateLimiter } = require("../middleware/rateLimiter");

const router = express.Router();

/**
 * @openapi
 * /api/export/jobs:
 *   post:
 *     summary: Queue an async email export job
 *     tags: [Export]
 *     parameters:
 *       - in: query
 *         name: after
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: before
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: max
 *         schema: { type: integer, maximum: 500 }
 *     responses:
 *       202:
 *         description: Job accepted
 */
router.post(
  "/api/export/jobs",
  processRateLimiter,
  requireAuth,
  validate(processQuerySchema, "query"),
  (req, res, next) => jobsController.createExportJob(req, res, next),
);

/**
 * @openapi
 * /api/export/jobs/{jobId}:
 *   get:
 *     summary: Get async job status
 *     tags: [Export]
 */
router.get(
  "/api/export/jobs/:jobId",
  requireAuth,
  validate(jobIdParamSchema, "params"),
  (req, res, next) => jobsController.getJobStatus(req, res, next),
);

/**
 * @openapi
 * /api/export/jobs/{jobId}/download:
 *   get:
 *     summary: Download completed DOCX from async job
 *     tags: [Export]
 */
router.get(
  "/api/export/jobs/:jobId/download",
  requireAuth,
  validate(jobIdParamSchema, "params"),
  (req, res, next) => jobsController.downloadJobResult(req, res, next),
);

module.exports = { jobsRoutes: router };
