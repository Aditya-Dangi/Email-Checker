const { gmailService } = require("../services/gmail.service");
const { geminiService } = require("../services/gemini.service");
const { exportService } = require("../services/export.service");
const { ValidationError } = require("../utils/errors");

class ExportController {
  async downloadDocx(req, res, next) {
    try {
      const started = Date.now();
      const { emails } = await gmailService.fetchEmails(req.accessToken);
      const { emails: processed } = await geminiService.processEmails(emails);
      const docStarted = Date.now();
      const buffer = await exportService.buildDocxBuffer(processed);

      req.log?.info(
        {
          requestId: req.requestId,
          totalDurationMs: Date.now() - started,
          docxDurationMs: Date.now() - docStarted,
          emailCount: processed.length,
        },
        "DOCX export completed",
      );

      res.set({
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": 'attachment; filename="email-triage.docx"',
        "Content-Length": buffer.length,
      });
      return res.send(buffer);
    } catch (error) {
      return next(error);
    }
  }

  async downloadDocxFromBody(req, res, next) {
    try {
      const processed = req.body?.emails;
      if (!processed || !Array.isArray(processed) || processed.length === 0) {
        throw new ValidationError("No email data provided.");
      }

      const started = Date.now();
      const buffer = await exportService.buildDocxBuffer(processed);
      req.log?.info(
        {
          requestId: req.requestId,
          docxDurationMs: Date.now() - started,
          emailCount: processed.length,
        },
        "DOCX export from body completed",
      );

      res.set({
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": 'attachment; filename="email-triage.docx"',
        "Content-Length": buffer.length,
      });
      return res.send(buffer);
    } catch (error) {
      return next(error);
    }
  }
}

const exportController = new ExportController();
module.exports = { ExportController, exportController };
