const { v4: uuidv4 } = require("uuid");
const { extractTextFromFile } = require("../services/fileService");
const { generateLearningData } = require("../services/aiService");
const { saveHistoryRecord } = require("../services/historyService");

async function handleUpload(req, res, next) {
  try {
    if (!req.file) {
      res.status(400).json({ error: "Please attach a study material file under the field name 'file'." });
      return;
    }

    const extractedText = await extractTextFromFile(req.file);
    if (!extractedText || extractedText.trim().length < 20) {
      res.status(422).json({ error: "Could not extract enough text from this file. Try a clearer scan or text-based PDF." });
      return;
    }

    const learningData = await generateLearningData(extractedText, {
      fileName: req.file.originalname,
      mimeType: req.file.mimetype
    });

    const record = {
      id: uuidv4(),
      file_name: req.file.originalname,
      mime_type: req.file.mimetype,
      extracted_text: extractedText.slice(0, 20000),
      result: learningData,
      created_at: new Date().toISOString()
    };

    await saveHistoryRecord(record);

    res.json({
      upload_id: record.id,
      file_name: record.file_name,
      extracted_text_preview: extractedText.slice(0, 700),
      ...learningData
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { handleUpload };
