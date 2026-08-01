const { env } = require("./env");
const { GMAIL } = require("../utils/constants");

const gmailConfig = {
  scope: GMAIL.SCOPE,
  baseUrl: GMAIL.BASE_URL,
  authUrl: GMAIL.AUTH_URL,
  tokenUrl: GMAIL.TOKEN_URL,
  clientId: env.CLIENT_ID,
  clientSecret: env.CLIENT_SECRET,
  redirectUri: env.REDIRECT_URI,
};

module.exports = { gmailConfig };
