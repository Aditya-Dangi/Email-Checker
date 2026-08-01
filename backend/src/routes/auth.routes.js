const express = require("express");
const { authController } = require("../controllers/auth.controller");
const { validate } = require("../middleware/validate");
const { oauthCallbackSchema } = require("../schemas/request.schema");
const { authRateLimiter } = require("../middleware/rateLimiter");

const router = express.Router();

router.get("/login", authRateLimiter, (req, res, next) => authController.login(req, res, next));
router.get(
  "/auth/callback",
  authRateLimiter,
  validate(oauthCallbackSchema, "query"),
  (req, res, next) => authController.callback(req, res, next),
);
router.get("/api/auth/status", (req, res, next) => authController.status(req, res, next));
router.post("/api/auth/logout", authRateLimiter, (req, res, next) => authController.logout(req, res, next));

module.exports = { authRoutes: router };
