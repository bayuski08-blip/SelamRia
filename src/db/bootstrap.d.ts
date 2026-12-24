import type Database from "better-sqlite3";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";

export function resolveSqliteDbPath(): string;
export function resolveMediaUploadsRoot(): string;
export function isPersistentUploadsOutsidePublic(): boolean;
export function openConfiguredSqlite(dbFilePath?: string): Database.Database;
export function ensureSqliteMigrated<TSchema extends Record<string, unknown>>(
  sqlite: Database.Database,
  drizzleDb?: BetterSQLite3Database<TSchema>,
  migrationsFolder?: string
): void;
