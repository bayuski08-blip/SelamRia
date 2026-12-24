import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";

const dbFilePath = process.env.DATABASE_URL
  ? path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.DATABASE_URL)
  : path.join(process.cwd(), "data", "selamria.db");

fs.mkdirSync(path.dirname(dbFilePath), { recursive: true });

const globalForDb = globalThis as unknown as {
  __selamriaSqlite?: Database.Database;
};

function createSqliteConnection(): Database.Database {
  const sqlite = new Database(dbFilePath);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  return sqlite;
}

export const sqlite =
  globalForDb.__selamriaSqlite ?? createSqliteConnection();

if (process.env.NODE_ENV !== "production") {
  globalForDb.__selamriaSqlite = sqlite;
}

export const db = drizzle(sqlite, { schema });
export * from "./schema";
