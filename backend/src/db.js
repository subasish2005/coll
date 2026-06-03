const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

const dataDir = path.join(__dirname, "..", "data");
const dbPath = path.join(dataDir, "market.db");

if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(dbPath);

const run = (sql, params = []) => {
    const stmt = db.prepare(sql);
    return Promise.resolve(stmt.run(...params));
};

const get = (sql, params = []) => {
    const stmt = db.prepare(sql);
    return Promise.resolve(stmt.get(...params));
};

const all = (sql, params = []) => {
    const stmt = db.prepare(sql);
    return Promise.resolve(stmt.all(...params));
};

const exec = (sql) => {
    db.exec(sql);
    return Promise.resolve();
};

const initDb = async () => {
    const schemaPath = path.join(__dirname, "..", "db", "schema.sql");
    const seedPath = path.join(__dirname, "..", "db", "seed.sql");
    const schemaSql = fs.readFileSync(schemaPath, "utf8");
    await exec(schemaSql);

    const stockCount = await get("SELECT COUNT(*) as count FROM stocks");
    if (stockCount && stockCount.count === 0 && fs.existsSync(seedPath)) {
        const seedSql = fs.readFileSync(seedPath, "utf8");
        await exec(seedSql);
    }
};

module.exports = { db, run, get, all, exec, initDb };
