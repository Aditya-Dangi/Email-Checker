const { gmailService } = require("../services/gmail.service");
const { geminiService } = require("../services/gemini.service");
const { exportService } = require("../services/export.service");
const metrics = require("../utils/metrics");

class GmailController {
  async processJson(req, res, next) {
    try {
      const started = Date.now();
      const { after, before, max } = req.query;
      const { emails, query, count } = await gmailService.fetchEmails(req.accessToken, {
        maxResults: max,
        after,
        before,
      });
      const geminiStarted = Date.now();
      const { emails: processed, meta } = await geminiService.processEmails(emails);
      const totalMs = Date.now() - started;
      metrics.gmailFetchDuration.observe((geminiStarted - started) / 1000);
      req.log?.info(
        {
          requestId: req.requestId,
          query,
          fetchedCount: count,
          gmailDurationMs: geminiStarted - started,
          geminiDurationMs: Date.now() - geminiStarted,
          totalDurationMs: totalMs,
          aiMode: meta.aiMode,
        },
        "Email processing completed",
      );
      return res.json({ count: processed.length, emails: processed, meta });
    } catch (error) {
      return next(error);
    }
  }

  async processHtml(req, res, next) {
    try {
      const { emails } = await gmailService.fetchEmails(req.accessToken);
      const { emails: processed } = await geminiService.processEmails(emails);
      const csvBase64 = exportService.buildCsvBase64(processed);
      const html = exportService.buildHtmlTable(processed, csvBase64);
      return res.send(html);
    } catch (error) {
      return next(error);
    }
  }
}

const gmailController = new GmailController();
module.exports = { GmailController, gmailController };
