const { requireAuth } = require("../middleware/auth");
const { authService } = require("../services/auth.service");

describe("auth middleware", () => {
  test("sets access token on request", async () => {
    const req = { session: {}, path: "/api/process" };
    const res = { status: jest.fn().mockReturnThis(), send: jest.fn() };
    const next = jest.fn();

    const spy = jest
      .spyOn(authService, "refreshAccessTokenIfNeeded")
      .mockResolvedValueOnce("token-123");

    await requireAuth(req, res, next);

    expect(req.accessToken).toBe("token-123");
    expect(next).toHaveBeenCalledWith();
    spy.mockRestore();
  });

  test("returns html for /process", async () => {
    const req = { session: {}, path: "/process" };
    const res = { status: jest.fn().mockReturnThis(), send: jest.fn() };
    const next = jest.fn();

    const spy = jest
      .spyOn(authService, "refreshAccessTokenIfNeeded")
      .mockResolvedValueOnce(null);

    await requireAuth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.send).toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
    spy.mockRestore();
  });
});
