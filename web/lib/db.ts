import "server-only";
import mysql, { type Pool } from "mysql2/promise";

// One pool per server instance; reused across hot reloads and warm serverless invocations.
const g = globalThis as unknown as { __mysqlPool?: Pool };

export function db(): Pool {
  if (!g.__mysqlPool) {
    const uri = process.env.DATABASE_URL;
    if (!uri) throw new Error("DATABASE_URL is not set");
    // Managed MySQL (e.g. Aiven) requires TLS: pass its CA certificate in DB_CA (use \n for line breaks).
    const ca = process.env.DB_CA?.replace(/\\n/g, "\n");
    const ssl = ca ? { ca } : process.env.DB_SSL_INSECURE === "true" ? { rejectUnauthorized: false } : undefined;
    g.__mysqlPool = mysql.createPool({
      uri, ssl, charset: "utf8mb4", timezone: "Z",
      connectionLimit: 3, // small: serverless instances multiply, and managed plans cap connections
      waitForConnections: true, enableKeepAlive: true, idleTimeout: 30_000,
    });
  }
  return g.__mysqlPool;
}
