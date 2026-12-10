
const express = require("express");
const multer = require("multer");

const router = express.Router();

const { analyzeImage } =
  require("../controllers/aiController");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});

router.post(
  "/analyze-image",
  upload.single("image"),
  analyzeImage
);

module.exports = router;
