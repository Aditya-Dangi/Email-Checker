const axios = require("axios");
const crypto = require("crypto");
const { gmailConfig } = require("../config/gmail");
const { AuthenticationError, ExternalAPIError } = require("../utils/errors");

class AuthService {
  createOauthState() {
    return crypto.randomBytes(16).toString("hex");
  }

  createAuthUrl(state) {
    if (!gmailConfig.clientId || !gmailConfig.redirectUri) {
      throw new AuthenticationError("OAuth client configuration is missing");
    }

    return (
      `${gmailConfig.authUrl}?` +
      `client_id=${encodeURIComponent(gmailConfig.clientId)}` +
      "&response_type=code" +
      `&redirect_uri=${encodeURIComponent(gmailConfig.redirectUri)}` +
      `&scope=${encodeURIComponent(gmailConfig.scope)}` +
      `&state=${encodeURIComponent(state)}` +
      "&access_type=offline" +
      "&prompt=consent"
    );
  }

  async refreshAccessTokenIfNeeded(session) {
    const oauth = session?.oauth;
    if (!oauth?.accessToken) return null;

    const now = Date.now();
    const expiresAt = oauth.expiresAt || 0;
    if (expiresAt > now + 60 * 1000) {
      return oauth.accessToken;
    }

    if (!oauth.refreshToken) {
      session.oauth = null;
      return null;
    }

    try {
      const tokenResponse = await axios.post(
        gmailConfig.tokenUrl,
        new URLSearchParams({
          client_id: gmailConfig.clientId,
          client_secret: gmailConfig.clientSecret,
          refresh_token: oauth.refreshToken,
          grant_type: "refresh_token",
        }),
        { headers: { "Content-Type": "application/x-www-form-urlencoded" } },
      );

      const { access_token, expires_in, token_type } = tokenResponse.data;
      session.oauth = {
        ...oauth,
        accessToken: access_token,
        tokenType: token_type,
        expiresAt: Date.now() + (expires_in || 3600) * 1000,
      };

      return access_token;
    } catch (error) {
      session.oauth = null;
      throw new ExternalAPIError("Token refresh failed", error.response?.data || error.message);
    }
  }

  async exchangeCodeForToken(code) {
    try {
      const tokenResponse = await axios.post(
        gmailConfig.tokenUrl,
        new URLSearchParams({
          client_id: gmailConfig.clientId,
          client_secret: gmailConfig.clientSecret,
          code,
          redirect_uri: gmailConfig.redirectUri,
          grant_type: "authorization_code",
        }),
        { headers: { "Content-Type": "application/x-www-form-urlencoded" } },
      );
      return tokenResponse.data;
    } catch (error) {
      throw new ExternalAPIError("Token exchange failed", error.response?.data || error.message);
    }
  }

  /**
   * Exchange a stored refresh token for a fresh access token.
   * Used by background workers that cannot access the user's session.
   */
  async getAccessTokenFromRefreshToken(refreshToken) {
    if (!refreshToken) {
      throw new AuthenticationError("No refresh token provided for background job");
    }
    try {
      const tokenResponse = await axios.post(
        gmailConfig.tokenUrl,
        new URLSearchParams({
          client_id: gmailConfig.clientId,
          client_secret: gmailConfig.clientSecret,
          refresh_token: refreshToken,
          grant_type: "refresh_token",
        }),
        { headers: { "Content-Type": "application/x-www-form-urlencoded" } },
      );
      return tokenResponse.data.access_token;
    } catch (error) {
      throw new ExternalAPIError("Background token refresh failed", error.response?.data || error.message);
    }
  }
}

const authService = new AuthService();
module.exports = { AuthService, authService };
