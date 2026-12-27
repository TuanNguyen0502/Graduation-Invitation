// Creates the tables if they do not exist. Usage: npm run db:init (reads DATABASE_URL from .env.local).
import { readFile } from "node:fs/promises";
import mysql from "mysql2/promise";

const url = process.env.DATABASE_URL;
if (!url) { console.error("DATABASE_URL is not set"); process.exit(1); }

const ca = process.env.DB_CA?.replace(/\\n/g, "\n");
const ssl = ca ? { ca } : process.env.DB_SSL_INSECURE === "true" ? { rejectUnauthorized: false } : undefined;

const sql = await readFile(new URL("../db/schema.sql", import.meta.url), "utf8");
const conn = await mysql.createConnection({ uri: url, ssl, charset: "utf8mb4" });
try {
  for (const stmt of sql.split(/;\s*(?:\n|$)/).map((s) => s.replace(/^--.*$/gm, "").trim()).filter(Boolean)) {
    await conn.query(stmt);
  }
  console.log("Database schema is up to date.");
} finally {
  await conn.end();
}
