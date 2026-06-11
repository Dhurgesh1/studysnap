const fs = require("fs/promises");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");

const historyFile = path.join(__dirname, "..", "..", "data", "history.json");

const supabase = process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
  : null;

const tableName = process.env.SUPABASE_HISTORY_TABLE || "study_history";

async function saveHistoryRecord(record) {
  if (supabase) {
    const { error } = await supabase.from(tableName).insert(record);
    if (error) throw error;
    return;
  }

  const records = await readLocalHistory();
  records.unshift(record);
  await fs.mkdir(path.dirname(historyFile), { recursive: true });
  await fs.writeFile(historyFile, JSON.stringify(records.slice(0, 50), null, 2));
}

async function listHistoryRecords() {
  if (supabase) {
    const { data, error } = await supabase
      .from(tableName)
      .select("id,file_name,mime_type,result,created_at")
      .order("created_at", { ascending: false })
      .limit(25);

    if (error) throw error;
    return data || [];
  }

  return readLocalHistory();
}

async function readLocalHistory() {
  try {
    const content = await fs.readFile(historyFile, "utf8");
    return JSON.parse(content);
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

module.exports = { saveHistoryRecord, listHistoryRecords };
