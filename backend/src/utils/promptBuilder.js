function buildEmailTriagePrompt(emails) {
  const emailList = emails
    .map(
      (email, idx) =>
        `Email ${idx + 1}:\nSubject: ${email.subject}\nFrom: ${email.sender?.emailAddress?.address || "unknown"}\nPreview: ${email.bodyPreview}\nDate: ${email.date || "unknown"}`,
    )
    .join("\n\n");

  return `You are an email triage assistant. Analyze each email below and return a JSON array.
For each email return an object with:
- "title": a short descriptive title (max 60 chars)
- "summary": a comprehensive summary of 50-70 words covering the key points of the email
- "priority": one of "P1" (critical), "P2" (high), "P3" (medium), "P4" (low)
- "score": a numeric importance score from 0 to 100, where:
    P1 (critical) = 75-100
    P2 (high) = 50-74
    P3 (medium) = 25-49
    P4 (low) = 0-24
  Use the full range within each priority level to differentiate emails.
- "date": the date of the email as provided

Return ONLY valid JSON — no markdown, no explanation.

Emails:
${emailList}`;
}

module.exports = { buildEmailTriagePrompt };
