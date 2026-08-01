const { z } = require("zod");

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const processQuerySchema = z.object({
  after: z.string().regex(ISO_DATE, "must be YYYY-MM-DD").optional(),
  before: z.string().regex(ISO_DATE, "must be YYYY-MM-DD").optional(),
  max: z.coerce.number().int().positive().max(500).default(500),
});

const oauthCallbackSchema = z.object({
  code: z.string().min(1, "code is required"),
  state: z.string().min(1, "state is required"),
});

const downloadDocxBodySchema = z.object({
  emails: z
    .array(
      z.object({
        title: z.string().min(1).max(120),
        summary: z.string().min(1).max(1000),
        priority: z.enum(["P1", "P2", "P3", "P4"]),
        score: z.number().min(0).max(100),
        date: z.string().optional(),
      }),
    )
    .min(1, "emails must not be empty"),
});

const jobIdParamSchema = z.object({
  jobId: z.string().min(1, "jobId is required"),
});

module.exports = {
  processQuerySchema,
  oauthCallbackSchema,
  downloadDocxBodySchema,
  jobIdParamSchema,
};
