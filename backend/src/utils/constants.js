const PRIORITY_BANDS = {
  P1: [75, 100],
  P2: [50, 74],
  P3: [25, 49],
  P4: [0, 24],
};

const PRIORITIES = Object.keys(PRIORITY_BANDS);

const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  RATE_LIMITED: 429,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
};

const GMAIL = {
  SCOPE: "https://www.googleapis.com/auth/gmail.readonly",
  BASE_URL: "https://gmail.googleapis.com/gmail/v1",
  AUTH_URL: "https://accounts.google.com/o/oauth2/v2/auth",
  TOKEN_URL: "https://oauth2.googleapis.com/token",
  DEFAULT_MAX_RESULTS: 500,
  PAGE_LIMIT: 500,
  DETAIL_BATCH_SIZE: 20,
  DETAIL_CONCURRENCY: 5,
  DETAIL_TIMEOUT_MS: 8000,
  OVERALL_DEADLINE_MS: 45000,
  LIST_TIMEOUT_MS: 10000,
};

const GEMINI = {
  MODEL_URL:
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent",
  LLM_BATCH_SIZE: 15,
  REQUEST_TIMEOUT_MS: 15000,
};

module.exports = {
  PRIORITY_BANDS,
  PRIORITIES,
  HTTP_STATUS,
  GMAIL,
  GEMINI,
};
