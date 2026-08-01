class AppError extends Error {
  constructor(message, statusCode, code, details) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Error.captureStackTrace?.(this, this.constructor);
  }
}

class AuthenticationError extends AppError {
  constructor(message = "Authentication failed", details) {
    super(message, 401, "AUTHENTICATION_ERROR", details);
  }
}

class ValidationError extends AppError {
  constructor(message = "Validation failed", details) {
    super(message, 400, "VALIDATION_ERROR", details);
  }
}

class ExternalAPIError extends AppError {
  constructor(message = "External API error", details) {
    super(message, 502, "EXTERNAL_API_ERROR", details);
  }
}

class GeminiError extends AppError {
  constructor(message = "Gemini processing error", details) {
    super(message, 502, "GEMINI_ERROR", details);
  }
}

class GmailError extends AppError {
  constructor(message = "Gmail API error", details) {
    super(message, 502, "GMAIL_ERROR", details);
  }
}

class RateLimitError extends AppError {
  constructor(message = "Too many requests", details) {
    super(message, 429, "RATE_LIMIT_ERROR", details);
  }
}

class NotFoundError extends AppError {
  constructor(message = "Resource not found", details) {
    super(message, 404, "NOT_FOUND_ERROR", details);
  }
}

/** Safe user-facing messages keyed by error code. Never expose internal detail. */
const SAFE_CLIENT_MESSAGES = {
  AUTHENTICATION_ERROR: "Authentication required. Please log in.",
  VALIDATION_ERROR: "The request contains invalid or missing data.",
  EXTERNAL_API_ERROR: "An external service is temporarily unavailable.",
  GEMINI_ERROR: "AI analysis encountered an error.",
  GMAIL_ERROR: "Email service encountered an error.",
  RATE_LIMIT_ERROR: "Too many requests. Please wait before retrying.",
  NOT_FOUND_ERROR: "The requested resource was not found.",
  INTERNAL_SERVER_ERROR: "An unexpected error occurred.",
};

module.exports = {
  AppError,
  AuthenticationError,
  ValidationError,
  ExternalAPIError,
  GeminiError,
  GmailError,
  RateLimitError,
  NotFoundError,
  SAFE_CLIENT_MESSAGES,
};
