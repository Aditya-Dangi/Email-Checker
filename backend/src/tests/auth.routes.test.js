const request = require("supertest");
const { createApp } = require("../app");

describe("auth routes", () => {
  test("GET /api/auth/status returns unauthenticated without session token", async () => {
    const app = createApp();
    const response = await request(app).get("/api/auth/status");

    expect(response.status).toBe(200);
    expect(response.body.authenticated).toBe(false);
  });

  test("POST /api/auth/logout returns ok", async () => {
    const app = createApp();
    const response = await request(app).post("/api/auth/logout");

    expect(response.status).toBe(200);
    expect(response.body.ok).toBe(true);
  });
});
