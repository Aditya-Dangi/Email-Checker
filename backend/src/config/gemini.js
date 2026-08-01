const { env } = require("./env");
const { GEMINI } = require("../utils/constants");

const geminiConfig = {
  apiKey: env.GEMINI_API_KEY,
  modelUrl: GEMINI.MODEL_URL,
  requestTimeoutMs: GEMINI.REQUEST_TIMEOUT_MS,
};

module.exports = { geminiConfig };
