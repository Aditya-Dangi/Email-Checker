const { enqueueExportJob, getJobStatus, getJobResult } = require("../services/queue.service");
const { NotFoundError, ValidationError, AuthenticationError } = require("../utils/errors");
const { getExportQueue } = require("../config/queue");

class JobsController {
  async createExportJob(req, res, next) {
    try {
      if (!getExportQueue()) {
        throw new ValidationError("Async export is not available. Redis not configured.");
      }
      const refreshToken = req.session?.oauth?.refreshToken;
      if (!refreshToken) {
        throw new AuthenticationError("No refresh token available. Please re-authenticate to enable async export.");
      }
      const { after, before, max } = req.query;
      const { jobId, cached } = await enqueueExportJob({
        refreshToken,
        userEmail: req.session?.userEmail || "unknown",
        after,
        before,
        max: max ? parseInt(max, 10) : 500,
      });
      return res.status(202).json({
        jobId,
        cached,
        statusUrl: `/api/export/jobs/${jobId}`,
        downloadUrl: `/api/export/jobs/${jobId}/download`,
      });
    } catch (error) {
      return next(error);
    }
  }

  async getJobStatus(req, res, next) {
    try {
      const { jobId } = req.params;
      const status = await getJobStatus(jobId, req.session?.userEmail);
      if (!status) {
        throw new NotFoundError(`Job ${jobId} not found.`);
      }
      return res.json(status);
    } catch (error) {
      return next(error);
    }
  }

  async downloadJobResult(req, res, next) {
    try {
      const { jobId } = req.params;
      const buffer = await getJobResult(jobId, req.session?.userEmail);
      if (!buffer) {
        throw new NotFoundError("Export result not found or expired.");
      }
      res.set({
        "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="email-triage-${jobId}.docx"`,
        "Content-Length": buffer.length,
      });
      return res.send(buffer);
    } catch (error) {
      return next(error);
    }
  }
}

const jobsController = new JobsController();
module.exports = { JobsController, jobsController };
