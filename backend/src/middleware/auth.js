const { AuthenticationError } = require("../utils/errors");
const { authService } = require("../services/auth.service");

async function requireAuth(req, res, next) {
  try {
    const accessToken = await authService.refreshAccessTokenIfNeeded(req.session);
    if (!accessToken) {
      if (req.path === "/process") {
        return res
          .status(401)
          .send("<h2>Not authenticated. <a href='/login'>Login first</a></h2>");
      }
      return next(new AuthenticationError("Not authenticated. Login first via /login"));
    }
    req.accessToken = accessToken;
    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = { requireAuth };
