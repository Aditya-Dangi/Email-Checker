const request = require("supertest");
const { createApp } = require("../app");

describe("health routes", () => {
  test("GET /health returns health payload", async () => {
    const app = createApp();
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
    expect(response.body.ok).toBe(true);
    expect(response.body.service).toBe("email-checker");
  });

  test("GET /version returns version", async () => {
    const app = createApp();
    const response = await request(app).get("/version");

    expect(response.status).toBe(200);
    expect(response.body.version).toBeDefined();
  });
});
