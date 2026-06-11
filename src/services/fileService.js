const fs = require("fs/promises");
const pdfParse = require("pdf-parse");
const { createWorker } = require("tesseract.js");

async function extractTextFromFile(file) {
  if (file.mimetype === "application/pdf") {
    const buffer = await fs.readFile(file.path);
    const parsed = await pdfParse(buffer);
    return normalizeText(parsed.text);
  }

  if (file.mimetype.startsWith("text/")) {
    const text = await fs.readFile(file.path, "utf8");
    return normalizeText(text);
  }

  if (file.mimetype.startsWith("image/")) {
    return extractImageText(file.path);
  }

  throw new Error("Unsupported file type.");
}

async function extractImageText(filePath) {
  const worker = await createWorker("eng");

  try {
    const result = await worker.recognize(filePath);
    return normalizeText(result.data.text);
  } finally {
    await worker.terminate();
  }
}

function normalizeText(text) {
  return String(text || "")
    .replace(/\r/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

module.exports = { extractTextFromFile };
