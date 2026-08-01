const { GeminiService } = require("../services/gemini.service");
const { geminiConfig } = require("../config/gemini");

describe("gemini service", () => {
  test("falls back to mock when api key is missing", async () => {
    const service = new GeminiService({ post: jest.fn() });
    const originalApiKey = geminiConfig.apiKey;
    geminiConfig.apiKey = "";

    const result = await service.processEmails([
      {
        subject: "Subject",
        bodyPreview: "Body",
        date: "2026-08-01",
        sender: { emailAddress: { address: "a@example.com" } },
      },
    ]);

    expect(result.emails).toHaveLength(1);
    expect(result.emails[0].priority).toMatch(/P[1-4]/);
    expect(result.meta.aiMode).toBe("fallback");
    expect(result.meta.fallbackReason).toBe("not_configured");

    geminiConfig.apiKey = originalApiKey;
  });
});
