const express = require("express");
const multer = require("multer");
const path = require("path");
const { handleUpload } = require("../controllers/uploadController");

const router = express.Router();

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, path.join(__dirname, "..", "..", "uploads")),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-z0-9_.-]/gi, "_").toLowerCase();
    cb(null, `${Date.now()}-${safeName}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [
      "application/pdf",
      "text/plain",
      "text/markdown",
      "image/png",
      "image/jpeg",
      "image/webp"
    ];

    if (allowed.includes(file.mimetype)) {
      cb(null, true);
      return;
    }

    cb(new Error("Unsupported file type. Upload a PDF, text, markdown, PNG, JPG, or WEBP file."));
  }
});

router.post("/", upload.single("file"), handleUpload);

module.exports = router;
