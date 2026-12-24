import type Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import {
  ensureSqliteMigrated,
  openConfiguredSqlite,
  resolveSqliteDbPath,
} from "./bootstrap";
import * as schema from "./schema";

const dbFilePath = resolveSqliteDbPath();

const globalForDb = globalThis as unknown as {
  __selamriaSqlite?: Database.Database;
  __selamriaMigratedPath?: string;
};

export const sqlite =
  globalForDb.__selamriaSqlite ?? openConfiguredSqlite(dbFilePath);

if (process.env.NODE_ENV !== "production") {
  globalForDb.__selamriaSqlite = sqlite;
}

export const db = drizzle(sqlite, { schema });

if (globalForDb.__selamriaMigratedPath !== dbFilePath) {
  ensureSqliteMigrated(sqlite, db);
  globalForDb.__selamriaMigratedPath = dbFilePath;
}

export * from "./schema";
