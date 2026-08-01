const { z } = require("zod");

const prioritySchema = z.enum(["P1", "P2", "P3", "P4"]);

const aiEmailSchema = z.object({
  title: z.string().min(1).max(60),
  summary: z.string().min(20).max(600),
  priority: prioritySchema,
  score: z.number().min(0).max(100),
  date: z.string().default(""),
});

const aiResponseSchema = z.array(aiEmailSchema);

module.exports = {
  aiEmailSchema,
  aiResponseSchema,
};
