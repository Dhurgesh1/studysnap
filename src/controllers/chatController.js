const { answerTutorQuestion } = require("../services/aiService");

async function handleChat(req, res, next) {
  try {
    const { message, context, history } = req.body || {};

    if (!message || typeof message !== "string") {
      res.status(400).json({ error: "Message is required." });
      return;
    }

    const answer = await answerTutorQuestion({
      message,
      context: typeof context === "string" ? context : "",
      history: Array.isArray(history) ? history : []
    });

    res.json({ answer });
  } catch (error) {
    next(error);
  }
}

module.exports = { handleChat };
