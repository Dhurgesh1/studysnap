const path = require("path");
const express = require("express");
const cors = require("cors");

const uploadRoutes = require("./routes/uploadRoutes");
const chatRoutes = require("./routes/chatRoutes");
const historyRoutes = require("./routes/historyRoutes");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true }));

  app.use(express.static(path.join(__dirname, "..")));

  app.use("/upload", uploadRoutes);
  app.use("/chat", chatRoutes);
  app.use("/history", historyRoutes);

  app.get("/health", (_req, res) => {
    res.json({ ok: true, service: "StudySnap" });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
