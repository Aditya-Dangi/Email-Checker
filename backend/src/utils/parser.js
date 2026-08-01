const { z } = require("zod");
const { aiResponseSchema } = require("../schemas/ai.schema");
const { ValidationError } = require("./errors");

const fencedJsonRegex = /^```(?:json)?\s*([\s\S]*?)\s*```$/i;

function normalizeGeminiText(rawText) {
  if (typeof rawText !== "string") {
    throw new ValidationError("Gemini response is not text");
  }

  const trimmed = rawText.trim();
  const fenced = trimmed.match(fencedJsonRegex);
  return fenced ? fenced[1].trim() : trimmed;
}

function parseAndValidateAiResponse(rawText) {
  const normalized = normalizeGeminiText(rawText);
  let parsed;

  try {
    parsed = JSON.parse(normalized);
  } catch (error) {
    throw new ValidationError("Gemini returned invalid JSON", {
      parseError: error.message,
    });
  }

  const result = aiResponseSchema.safeParse(parsed);
  if (!result.success) {
    throw new ValidationError("Gemini JSON schema validation failed", {
      issues: z.treeifyError(result.error),
    });
  }

  return result.data;
}

module.exports = {
  normalizeGeminiText,
  parseAndValidateAiResponse,
};
