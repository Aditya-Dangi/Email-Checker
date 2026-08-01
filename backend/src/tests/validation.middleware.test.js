const express = require("express");
const request = require("supertest");
const { z } = require("zod");
const { validate } = require("../middleware/validate");

describe("validate middleware", () => {
  test("returns 400 for invalid payload", async () => {
    const app = express();
    app.use(express.json());
    app.post(
      "/test",
      validate(z.object({ name: z.string().min(1) })),
      (_req, res) => res.json({ ok: true }),
    );
    app.use((err, _req, res) => res.status(err.statusCode || 500).json({ error: err.message }));

    const response = await request(app).post("/test").send({});
    expect(response.status).toBe(400);
  });
});
