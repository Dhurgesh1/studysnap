function notFoundHandler(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(error, _req, res, _next) {
  console.error(error);

  if (error.name === "MulterError") {
    res.status(400).json({ error: error.message });
    return;
  }

  res.status(error.status || 500).json({
    error: error.message || "Something went wrong in StudySnap."
  });
}

module.exports = { notFoundHandler, errorHandler };
