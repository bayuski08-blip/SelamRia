import type Database from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import {
  ensureSqliteMigrated,
  openConfiguredSqlite,
  resolveSqliteDbPath,
} from "./bootstrap.mjs";
import * as schema from "./schema";

export type SelamriaDatabase = BetterSQLite3Database<typeof schema>;

const globalForDb = globalThis as unknown as {
  __selamriaDbState?: {
    sqlite: Database.Database;
    db: SelamriaDatabase;
    dbFilePath: string;
  };
};

function getOrInitDbState() {
  const dbFilePath = resolveSqliteDbPath();
  const existing = globalForDb.__selamriaDbState;
  if (existing && existing.dbFilePath === dbFilePath) {
    return existing;
  }

  const sqlite = openConfiguredSqlite(dbFilePath);
  const instance = drizzle(sqlite, { schema });
  ensureSqliteMigrated(sqlite, instance);

  const state = { sqlite, db: instance, dbFilePath };
  globalForDb.__selamriaDbState = state;
  return state;
}

export function getSqlite(): Database.Database {
  return getOrInitDbState().sqlite;
}

/**
 * Lazy SQLite Drizzle proxy so Next.js build workers never open native `better-sqlite3`
 * handles during static page data collection; initializes once on first actual query.
 */
export const db: SelamriaDatabase = new Proxy({} as SelamriaDatabase, {
  get(_target, prop) {
    const instance = getOrInitDbState().db;
    const value = Reflect.get(instance, prop, instance);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});

export * from "./schema";
