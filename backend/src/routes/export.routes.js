const express = require("express");
const { exportController } = require("../controllers/export.controller");
const { requireAuth } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const { downloadDocxBodySchema } = require("../schemas/request.schema");

const router = express.Router();

router.get("/download", requireAuth, (req, res, next) => exportController.downloadDocx(req, res, next));
router.post("/api/download-docx", requireAuth, validate(downloadDocxBodySchema, "body"), (req, res, next) =>
  exportController.downloadDocxFromBody(req, res, next),
);

module.exports = { exportRoutes: router };
