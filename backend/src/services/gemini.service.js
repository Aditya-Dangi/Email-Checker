const axios = require("axios");
const CircuitBreaker = require("opossum");
const { geminiConfig } = require("../config/gemini");
const { GEMINI, PRIORITIES, PRIORITY_BANDS } = require("../utils/constants");
const { buildEmailTriagePrompt } = require("../utils/promptBuilder");
const { parseAndValidateAiResponse } = require("../utils/parser");
const { retry } = require("../utils/retry");
const { GeminiError } = require("../utils/errors");
const { logger } = require("../utils/logger");
const metrics = require("../utils/metrics");

const RETRYABLE_REASONS = new Set(["service_error", "invalid_json", "timeout"]);

class GeminiService {
  constructor(httpClient = axios) {
    this.httpClient = httpClient;
    this.breaker = new CircuitBreaker(
      async ({ prompt }) => {
        const response = await this.httpClient.post(
          // API key moved to header — never appears in URLs or logs
          geminiConfig.modelUrl,
          { contents: [{ parts: [{ text: prompt }] }] },
          {
            headers: {
              "content-type": "application/json",
              "x-goog-api-key": geminiConfig.apiKey,
            },
            timeout: geminiConfig.requestTimeoutMs,
          },
        );
        return response?.data?.candidates?.[0]?.content?.parts?.[0]?.text || "[]";
      },
      {
        timeout: geminiConfig.requestTimeoutMs + 1000,
        errorThresholdPercentage: 50,
        resetTimeout: 10000,
      },
    );
  }

  _classifyError(error) {
    if (error?.response?.status === 429) return "quota_exceeded";
    if (error?.response?.status >= 500) return "service_error";
    if (error?.code === "ECONNABORTED" || error?.code === "ETIMEDOUT") return "timeout";
    if (error?.name === "ValidationError" || error?.code === "VALIDATION_ERROR") return "invalid_json";
    if (error?.message?.toLowerCase().includes("json")) return "invalid_json";
    return "unknown";
  }

  mockProcessEmails(emails) {
    return emails
      .map((email, index) => {
        const priority = PRIORITIES[index % PRIORITIES.length];
        const [min, max] = PRIORITY_BANDS[priority];
        const score = Math.floor(Math.random() * (max - min + 1)) + min;
        return {
          title: email.subject || "(No Subject)",
          summary: email.bodyPreview || "No preview available.",
          priority,
          score,
          date: email.date || "",
        };
      })
      .sort((a, b) => b.score - a.score);
  }

  async processEmails(emails) {
    if (!geminiConfig.apiKey) {
      return {
        emails: this.mockProcessEmails(emails),
        meta: { aiMode: "fallback", fallbackReason: "not_configured" },
      };
    }

    const llmBatch = emails.slice(0, GEMINI.LLM_BATCH_SIZE);
    const restEmails = emails.slice(GEMINI.LLM_BATCH_SIZE);
    const prompt = buildEmailTriagePrompt(llmBatch);

    const geminiStart = Date.now();
    let llmResults = null;
    let fallbackReason = null;

    try {
      llmResults = await retry(
        async () => {
          const rawText = await this.breaker.fire({ prompt });
          return parseAndValidateAiResponse(rawText);
        },
        {
          retries: 1,
          initialDelayMs: 500,
          shouldRetry: (error) => {
            const reason = this._classifyError(error);
            return RETRYABLE_REASONS.has(reason);
          },
        },
      );
      metrics.geminiRequestDuration.observe(Date.now() - geminiStart);
    } catch (error) {
      fallbackReason = this._classifyError(error);
      metrics.geminiErrors.inc({ reason: fallbackReason });
      logger.warn({ err: error.message, fallbackReason }, "Gemini failed — using mock fallback");
      llmResults = null;
    }

    if (llmResults) {
      const mockResults = restEmails.length > 0 ? this.mockProcessEmails(restEmails) : [];
      const combined = llmResults.concat(mockResults).sort((a, b) => b.score - a.score);
      metrics.emailsProcessed.inc({ ai_mode: "live" }, combined.length);
      return { emails: combined, meta: { aiMode: "live", fallbackReason: null } };
    }

    const fallback = this.mockProcessEmails(emails).sort((a, b) => b.score - a.score);
    metrics.emailsProcessed.inc({ ai_mode: "fallback" }, fallback.length);
    return { emails: fallback, meta: { aiMode: "fallback", fallbackReason } };
  }
}

const geminiService = new GeminiService();
module.exports = { GeminiService, geminiService };
