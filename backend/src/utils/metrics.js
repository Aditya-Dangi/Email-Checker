const promClient = require("prom-client");

promClient.collectDefaultMetrics({ prefix: "email_checker_" });

const emailsProcessed = new promClient.Counter({
  name: "email_checker_emails_processed_total",
  help: "Total number of emails processed",
  labelNames: ["ai_mode"],
});

const gmailFetchDuration = new promClient.Histogram({
  name: "email_checker_gmail_fetch_duration_ms",
  help: "Duration of Gmail API fetch in milliseconds",
  buckets: [200, 500, 1000, 3000, 8000, 20000],
});

const geminiRequestDuration = new promClient.Histogram({
  name: "email_checker_gemini_request_duration_ms",
  help: "Duration of Gemini API request in milliseconds",
  buckets: [200, 500, 1000, 3000, 8000, 15000],
});

const geminiErrors = new promClient.Counter({
  name: "email_checker_gemini_errors_total",
  help: "Total Gemini API errors by reason",
  labelNames: ["reason"],
});

const exportJobsQueued = new promClient.Counter({
  name: "email_checker_export_jobs_total",
  help: "Total async export jobs queued",
  labelNames: ["status"],
});

const activeExportJobs = new promClient.Gauge({
  name: "email_checker_active_export_jobs",
  help: "Number of active export jobs",
});

module.exports = {
  register: promClient.register,
  emailsProcessed,
  gmailFetchDuration,
  geminiRequestDuration,
  geminiErrors,
  exportJobsQueued,
  activeExportJobs,
};
