const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "data");
const DB_FILE = path.join(DATA_DIR, "database.json");

function ensureDatabase() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR);
  }

  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(
      DB_FILE,
      JSON.stringify(
        {
          warnings: [],
          rankLogs: [],
          tickets: [],
        },
        null,
        2
      )
    );
  }
}

function readDatabase() {
  ensureDatabase();
  const raw = fs.readFileSync(DB_FILE, "utf8");
  return JSON.parse(raw);
}

function writeDatabase(data) {
  ensureDatabase();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

function addWarning(warning) {
  const db = readDatabase();
  db.warnings.push({
    id: Date.now().toString(),
    ...warning,
    createdAt: new Date().toISOString(),
  });
  writeDatabase(db);
}

function getWarnings(userId, guildId) {
  const db = readDatabase();
  return db.warnings.filter(
    (warn) => warn.userId === userId && warn.guildId === guildId
  );
}

function clearWarnings(userId, guildId) {
  const db = readDatabase();
  const before = db.warnings.length;

  db.warnings = db.warnings.filter(
    (warn) => !(warn.userId === userId && warn.guildId === guildId)
  );

  const removed = before - db.warnings.length;
  writeDatabase(db);
  return removed;
}

function addRankLog(log) {
  const db = readDatabase();
  db.rankLogs.push({
    id: Date.now().toString(),
    ...log,
    createdAt: new Date().toISOString(),
  });
  writeDatabase(db);
}

function addTicketLog(log) {
  const db = readDatabase();
  db.tickets.push({
    id: Date.now().toString(),
    ...log,
    createdAt: new Date().toISOString(),
  });
  writeDatabase(db);
}

module.exports = {
  addWarning,
  getWarnings,
  clearWarnings,
  addRankLog,
  addTicketLog,
};