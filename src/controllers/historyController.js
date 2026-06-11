const { listHistoryRecords } = require("../services/historyService");

async function getHistory(_req, res, next) {
  try {
    const records = await listHistoryRecords();
    res.json({ history: records });
  } catch (error) {
    next(error);
  }
}

module.exports = { getHistory };
