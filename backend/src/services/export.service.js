const { buildEmailCsv, buildEmailCsvBase64 } = require("../utils/csvGenerator");
const { buildEmailDocxBuffer, priorityColor } = require("../utils/docGenerator");

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

class ExportService {
  buildCsv(processed) {
    return buildEmailCsv(processed);
  }

  buildCsvBase64(processed) {
    return buildEmailCsvBase64(processed);
  }

  async buildDocxBuffer(processed) {
    return buildEmailDocxBuffer(processed);
  }

  buildHtmlTable(processed, csvBase64) {
    const tableRows = processed
      .map((email) => {
        const pct = Math.min(100, Math.max(0, email.score));
        const color = `#${priorityColor(email.priority).toLowerCase()}`;

        return `
        <tr>
          <td><span style="background:${color};color:#fff;padding:3px 10px;border-radius:12px;font-weight:700;font-size:12px;">${email.priority}</span></td>
          <td style="font-weight:600;">${escapeHtml(email.title)}</td>
          <td>${escapeHtml(email.summary)}</td>
          <td style="min-width:140px;">
            <div style="background:#e0e0e0;border-radius:3px;height:8px;overflow:hidden;">
              <div style="width:${pct}%;background:${color};height:100%;border-radius:3px;"></div>
            </div>
          </td>
        </tr>`;
      })
      .join("");

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Email Triage — AI Results</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f4f6f9; color: #333; }
    .toolbar { display:flex; align-items:center; justify-content:space-between; background:#1976d2; color:#fff; padding:0 24px; height:60px; }
    .toolbar h1 { font-size:20px; font-weight:600; }
    .btn { background:#fff; color:#1976d2; border:none; padding:8px 20px; border-radius:4px; font-weight:600; cursor:pointer; font-size:14px; text-decoration:none; }
    .btn:hover { opacity:.85; }
    .container { max-width:960px; margin:32px auto; padding:0 16px; }
    table { width:100%; border-collapse:collapse; background:#fff; border-radius:8px; overflow:hidden; box-shadow:0 1px 4px rgba(0,0,0,.1); }
    th { background:#1976d2; color:#fff; text-align:left; padding:12px 16px; font-size:13px; text-transform:uppercase; letter-spacing:.5px; }
    td { padding:14px 16px; border-bottom:1px solid #eee; font-size:14px; vertical-align:middle; }
    tr:last-child td { border-bottom:none; }
    tr:hover { background:#f9f9f9; }
    .actions { display:flex; gap:12px; margin-bottom:20px; justify-content:flex-end; }
    .count { color:#666; font-size:14px; margin-bottom:16px; }
  </style>
</head>
<body>
  <div class="toolbar">
    <h1>Email Agent &mdash; AI Triage</h1>
    <a class="btn" href="/process">Refresh</a>
  </div>
  <div class="container">
    <p class="count">${processed.length} emails processed</p>
    <div class="actions">
      <a class="btn" download="email-triage.csv" href="data:text/csv;base64,${csvBase64}" style="background:#1976d2;color:#fff;">&#11015; Download CSV</a>
      <a class="btn" href="/download" style="background:#1976d2;color:#fff;">&#11015; Download DOCX</a>
    </div>
    <table>
      <thead>
        <tr>
          <th>Priority</th>
          <th>Title</th>
          <th>Summary</th>
          <th>Importance</th>
        </tr>
      </thead>
      <tbody>${tableRows}</tbody>
    </table>
  </div>
</body>
</html>`;
  }
}

const exportService = new ExportService();
module.exports = { ExportService, exportService };
