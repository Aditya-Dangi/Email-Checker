const axios = require("axios");
const pLimit = require("p-limit");
const { gmailConfig } = require("../config/gmail");
const { GMAIL } = require("../utils/constants");
const { GmailError } = require("../utils/errors");
const { logger } = require("../utils/logger");
const { retry } = require("../utils/retry");

function isRetryable(error) {
  const status = error?.response?.status;
  if (status >= 500) return true;
  if (error?.code === "ECONNABORTED" || error?.code === "ETIMEDOUT") return true;
  if (error?.name === "AbortError" || error?.code === "ERR_CANCELED") return false;
  return false;
}

class GmailService {
  constructor(httpClient = axios) {
    this.httpClient = httpClient;
  }

  buildDateQuery({ after, before }) {
    let query = "";
    if (after) query += `after:${after.replace(/-/g, "/")} `;
    if (before) query += `before:${before.replace(/-/g, "/")} `;
    return query.trim();
  }

  async getProfile(accessToken) {
    try {
      const started = Date.now();
      const response = await this.httpClient.get(`${gmailConfig.baseUrl}/users/me/profile`, {
        headers: { Authorization: `Bearer ${accessToken}` },
        timeout: GMAIL.DETAIL_TIMEOUT_MS,
      });
      return { profile: response.data, durationMs: Date.now() - started };
    } catch (error) {
      throw new GmailError("Unable to read Gmail profile", error.response?.data || error.message);
    }
  }

  async _fetchMessageDetail(messageId, accessToken, signal) {
    const detail = await this.httpClient.get(
      `${gmailConfig.baseUrl}/users/me/messages/${messageId}`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        params: { format: "metadata", metadataHeaders: ["Subject", "From", "Date"] },
        timeout: GMAIL.DETAIL_TIMEOUT_MS,
        signal,
      },
    );
    const headers = detail.data.payload?.headers || [];
    const subject = headers.find((h) => h.name === "Subject")?.value || "(No Subject)";
    const from = headers.find((h) => h.name === "From")?.value || "unknown";
    const date = headers.find((h) => h.name === "Date")?.value || "";
    return {
      subject,
      bodyPreview: detail.data.snippet || "",
      date,
      sender: { emailAddress: { address: from } },
    };
  }

  async fetchEmails(accessToken, { maxResults = GMAIL.DEFAULT_MAX_RESULTS, after, before } = {}) {
    const query = this.buildDateQuery({ after, before });
    let allMessageIds = [];
    let pageToken = null;

    while (allMessageIds.length < maxResults) {
      const params = { maxResults: Math.min(GMAIL.PAGE_LIMIT, maxResults - allMessageIds.length) };
      if (query) params.q = query;
      if (pageToken) params.pageToken = pageToken;

      const listResponse = await retry(
        async () =>
          this.httpClient.get(`${gmailConfig.baseUrl}/users/me/messages`, {
            headers: { Authorization: `Bearer ${accessToken}` },
            params,
            timeout: GMAIL.LIST_TIMEOUT_MS,
          }),
        {
          retries: 1,
          initialDelayMs: 400,
          shouldRetry: (error) => isRetryable(error),
        },
      );

      const messages = listResponse.data.messages || [];
      allMessageIds = allMessageIds.concat(messages);
      pageToken = listResponse.data.nextPageToken;
      if (!pageToken) break;
    }

    // AbortController enforces an overall hard deadline for all detail fetches
    const controller = new AbortController();
    const overallTimer = setTimeout(() => controller.abort(), GMAIL.OVERALL_DEADLINE_MS);
    const limit = pLimit(GMAIL.DETAIL_CONCURRENCY);
    let failedCount = 0;

    try {
      const detailPromises = allMessageIds.map((message) =>
        limit(async () => {
          try {
            return await retry(
              () => this._fetchMessageDetail(message.id, accessToken, controller.signal),
              {
                retries: 1,
                initialDelayMs: 300,
                shouldRetry: (error) => isRetryable(error),
              },
            );
          } catch (error) {
            if (error?.name === "AbortError" || error?.code === "ERR_CANCELED") throw error;
            failedCount += 1;
            logger.warn({ messageId: message.id, err: error.message }, "Skipping failed message detail");
            return null;
          }
        }),
      );

      const results = await Promise.all(detailPromises);
      const emails = results.filter(Boolean);

      if (failedCount > 0) {
        logger.warn({ failedCount, total: allMessageIds.length }, "Partial Gmail fetch — some messages skipped");
      }

      return { emails, query, count: allMessageIds.length, failedCount };
    } finally {
      clearTimeout(overallTimer);
    }
  }
}

const gmailService = new GmailService();
module.exports = { GmailService, gmailService };
