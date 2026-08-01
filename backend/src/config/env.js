const crypto = require("crypto");
const { z } = require("zod");

const baseSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  FRONTEND_ORIGIN: z.string().url().default("http://localhost:4200"),
  CLIENT_ID: z.string().min(1).optional(),
  CLIENT_SECRET: z.string().min(1).optional(),
  REDIRECT_URI: z.string().url().optional(),
  GEMINI_API_KEY: z.string().min(1).optional(),
  SESSION_SECRET: z.string().min(32).optional(),
  SESSION_TTL_MS: z.coerce.number().int().positive().default(60 * 60 * 1000),
  REDIS_URL: z.string().url().optional(),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
  EXPORT_JOB_TTL_SECONDS: z.coerce.number().int().positive().default(600),
  CACHE_TTL_SECONDS: z.coerce.number().int().positive().default(300),
});

const parsed = baseSchema.safeParse(process.env);
if (!parsed.success) {
  const issues = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");
  // eslint-disable-next-line no-console
  console.error(`[env] FATAL: Invalid environment configuration: ${issues}`);
  if (process.env.NODE_ENV !== "test") process.exit(1);
}

const env = parsed.data || {};
const isProduction = env.NODE_ENV === "production";

if (isProduction) {
  const requiredInProd = ["SESSION_SECRET", "CLIENT_ID", "CLIENT_SECRET", "REDIRECT_URI", "REDIS_URL"];
  const missing = requiredInProd.filter((k) => !env[k]);
  if (missing.length > 0) {
    // eslint-disable-next-line no-console
    console.error(`[env] FATAL: Missing required production variables: ${missing.join(", ")}`);
    process.exit(1);
  }
}

if (!env.SESSION_SECRET) {
  // eslint-disable-next-line no-console
  console.warn("[env] SESSION_SECRET not set. Using temporary in-process secret.");
  env.SESSION_SECRET = crypto.randomBytes(32).toString("hex");
}

env.IS_PROD = isProduction;

module.exports = { env };
