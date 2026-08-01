const express = require("express");
const { gmailController } = require("../controllers/gmail.controller");
const { requireAuth } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const { processQuerySchema } = require("../schemas/request.schema");

const router = express.Router();

router.get("/api/process", validate(processQuerySchema, "query"), requireAuth, (req, res, next) =>
  gmailController.processJson(req, res, next),
);
router.get("/process", requireAuth, (req, res, next) => gmailController.processHtml(req, res, next));

module.exports = { gmailRoutes: router };
