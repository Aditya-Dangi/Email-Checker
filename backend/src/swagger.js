const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Email Triage Agent API",
      version: "1.0.0",
      description:
        "AI-powered Gmail triage API. Authenticates via Google OAuth 2.0, fetches emails, and uses Gemini to prioritize them.",
    },
    servers: [{ url: "/", description: "Current host" }],
    components: {
      securitySchemes: {
        sessionCookie: {
          type: "apiKey",
          in: "cookie",
          name: "email_agent.sid",
        },
      },
      schemas: {
        Email: {
          type: "object",
          properties: {
            title: { type: "string" },
            summary: { type: "string" },
            priority: { type: "string", enum: ["P1", "P2", "P3", "P4"] },
            score: { type: "integer", minimum: 0, maximum: 100 },
            date: { type: "string" },
          },
        },
        AiMeta: {
          type: "object",
          properties: {
            aiMode: { type: "string", enum: ["live", "fallback"] },
            fallbackReason: { type: "string", nullable: true },
          },
        },
        ErrorResponse: {
          type: "object",
          properties: {
            code: { type: "string" },
            message: { type: "string" },
            requestId: { type: "string" },
          },
        },
      },
    },
    tags: [
      { name: "Auth", description: "Google OAuth 2.0 authentication" },
      { name: "Emails", description: "Email fetch and AI triage" },
      { name: "Export", description: "DOCX export (sync and async)" },
      { name: "Health", description: "Liveness and readiness probes" },
    ],
  },
  apis: [
    "./backend/src/routes/*.routes.js",
    "./backend/src/controllers/*.controller.js",
  ],
};

function buildSwaggerSpec() {
  return swaggerJsdoc(options);
}

module.exports = { buildSwaggerSpec };
