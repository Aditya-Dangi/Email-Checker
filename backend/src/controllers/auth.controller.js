const { authService } = require("../services/auth.service");
const { gmailService } = require("../services/gmail.service");
const { env } = require("../config/env");
const { AuthenticationError } = require("../utils/errors");

class AuthController {
  login(req, res, next) {
    try {
      const state = authService.createOauthState();
      req.session.oauthState = state;
      const authUrl = authService.createAuthUrl(state);
      return res.redirect(authUrl);
    } catch (error) {
      return next(error);
    }
  }

  async callback(req, res, next) {
    const { code, state } = req.query;

    if (!code) {
      return next(new AuthenticationError("Authorization code missing"));
    }

    if (!state || state !== req.session.oauthState) {
      return next(new AuthenticationError("Invalid OAuth state"));
    }

    req.session.oauthState = null;

    try {
      const tokenData = await authService.exchangeCodeForToken(code);
      const { access_token, refresh_token, token_type, expires_in } = tokenData;

      req.session.oauth = {
        accessToken: access_token,
        refreshToken: refresh_token || req.session.oauth?.refreshToken || null,
        tokenType: token_type,
        expiresAt: Date.now() + (expires_in || 3600) * 1000,
      };

      try {
        const { profile } = await gmailService.getProfile(access_token);
        req.session.userEmail = profile?.emailAddress || null;
      } catch (_error) {
        req.session.userEmail = null;
      }

      return res.redirect(env.FRONTEND_ORIGIN);
    } catch (error) {
      return next(error);
    }
  }

  async status(req, res, next) {
    try {
      const accessToken = await authService.refreshAccessTokenIfNeeded(req.session);

      if (!accessToken) {
        return res.json({ authenticated: false });
      }

      return res.json({
        authenticated: true,
        userEmail: req.session.userEmail || null,
        expiresAt: req.session.oauth?.expiresAt || null,
      });
    } catch (error) {
      return next(error);
    }
  }

  logout(req, res, next) {
    req.session.destroy((error) => {
      if (error) {
        return next(error);
      }
      res.clearCookie("email_agent.sid");
      return res.json({ ok: true });
    });
  }
}

const authController = new AuthController();
module.exports = { AuthController, authController };
