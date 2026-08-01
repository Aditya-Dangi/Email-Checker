function toCsvValue(value) {
  const stringValue = String(value ?? "");
  return `"${stringValue.replace(/"/g, '""')}"`;
}

function buildEmailCsv(emails) {
  const header = ["Priority", "Score", "Title", "Summary", "Date"].join(",");
  const rows = emails.map((email) =>
    [
      toCsvValue(email.priority),
      toCsvValue(email.score),
      toCsvValue(email.title),
      toCsvValue(email.summary),
      toCsvValue(email.date),
    ].join(","),
  );
  return [header, ...rows].join("\n");
}

function buildEmailCsvBase64(emails) {
  return Buffer.from(buildEmailCsv(emails), "utf-8").toString("base64");
}

module.exports = { buildEmailCsv, buildEmailCsvBase64 };
