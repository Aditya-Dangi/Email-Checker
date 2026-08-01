const { exportService } = require("../services/export.service");

const emails = [
  {
    priority: "P1",
    score: 90,
    title: "Urgent production issue",
    summary: "A customer reported a production outage that needs immediate action and incident triage.",
    date: "2026-08-01",
  },
];

describe("export service", () => {
  test("builds CSV", () => {
    const csv = exportService.buildCsv(emails);
    expect(csv).toContain("Priority,Score,Title,Summary,Date");
    expect(csv).toContain("Urgent production issue");
  });

  test("builds DOCX buffer", async () => {
    const buffer = await exportService.buildDocxBuffer(emails);
    expect(Buffer.isBuffer(buffer)).toBe(true);
    expect(buffer.length).toBeGreaterThan(100);
  });
});
