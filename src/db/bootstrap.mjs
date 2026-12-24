import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { readMigrationFiles } from "drizzle-orm/migrator";

/**
 * Resolves the SQLite database file path across local dev and Railway deployments.
 * Priority:
 * 1. Explicit DATABASE_URL (supports `file:/data/selamria.db` or `/data/selamria.db`)
 * 2. Railway Volume mount path (`RAILWAY_VOLUME_MOUNT_PATH/selamria.db`)
 * 3. Default workspace path (`<cwd>/data/selamria.db`)
 */
export function resolveSqliteDbPath() {
  const rawDbUrl = process.env.DATABASE_URL?.trim();
  if (rawDbUrl) {
    if (/^(postgres|postgresql|mysql):\/\//i.test(rawDbUrl)) {
      throw new Error(
        "SelamRia menggunakan SQLite (Drizzle dialect sqlite), bukan PostgreSQL/MySQL. Hapus URL Postgres dari DATABASE_URL dan pasang Railway Volume (mis. /data) lalu isi DATABASE_URL=/data/selamria.db."
      );
    }
    const stripped = rawDbUrl.startsWith("file:")
      ? rawDbUrl.slice("file:".length)
      : rawDbUrl;
    return path.resolve(/*turbopackIgnore: true*/ process.cwd(), stripped);
  }

  const volumeMount = process.env.RAILWAY_VOLUME_MOUNT_PATH?.trim();
  if (volumeMount) {
    return path.resolve(/*turbopackIgnore: true*/ volumeMount, "selamria.db");
  }

  return path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "selamria.db");
}

/**
 * Resolves where uploaded audio/image media assets are stored.
 * Uses Railway Volume when available so uploaded assets survive redeploys.
 */
export function resolveMediaUploadsRoot() {
  const explicitDir = process.env.MEDIA_UPLOAD_DIR?.trim();
  if (explicitDir) {
    return path.resolve(/*turbopackIgnore: true*/ process.cwd(), explicitDir);
  }

  const volumeMount = process.env.RAILWAY_VOLUME_MOUNT_PATH?.trim();
  if (volumeMount) {
    return path.resolve(/*turbopackIgnore: true*/ volumeMount, "uploads");
  }

  return path.join(/*turbopackIgnore: true*/ process.cwd(), "public", "uploads");
}

export function isPersistentUploadsOutsidePublic() {
  const publicUploads = path.resolve(
    /*turbopackIgnore: true*/ process.cwd(),
    "public",
    "uploads"
  );
  return resolveMediaUploadsRoot() !== publicUploads;
}

export function openConfiguredSqlite(dbFilePath = resolveSqliteDbPath()) {
  fs.mkdirSync(path.dirname(dbFilePath), { recursive: true });
  const sqlite = new Database(dbFilePath);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  sqlite.pragma("busy_timeout = 5000");
  sqlite.pragma("synchronous = NORMAL");
  return sqlite;
}

/**
 * Applies Drizzle SQLite migrations idempotently.
 * If an existing database was created earlier via `drizzle-kit push` (no `__drizzle_migrations` table yet),
 * baselines the already-present schema migrations cleanly before running newer migrations.
 */
export function ensureSqliteMigrated(
  sqlite,
  drizzleDb,
  migrationsFolder = path.join(/*turbopackIgnore: true*/ process.cwd(), "drizzle")
) {
  if (!fs.existsSync(migrationsFolder)) {
    return;
  }

  const hasTable = (name) =>
    Boolean(
      sqlite
        .prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ? LIMIT 1")
        .get(name)
    );

  const hasDrizzleTable = hasTable("__drizzle_migrations");
  const hasExistingSchema = hasTable("levels") && hasTable("chapters");

  if (!hasDrizzleTable && hasExistingSchema) {
    const migrations = readMigrationFiles({ migrationsFolder });
    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS "__drizzle_migrations" (
        id SERIAL PRIMARY KEY,
        hash text NOT NULL,
        created_at numeric
      )
    `);

    const hasLatestPlan2Tables =
      hasTable("media_assets") &&
      hasTable("payment_events") &&
      hasTable("email_jobs") &&
      hasTable("legal_documents");

    const baselineList = hasLatestPlan2Tables ? migrations : migrations.slice(0, -1);
    const insertStmt = sqlite.prepare(
      'INSERT INTO "__drizzle_migrations" ("hash", "created_at") VALUES (?, ?)'
    );
    const tx = sqlite.transaction((items) => {
      for (const m of items) {
        insertStmt.run(m.hash, m.folderMillis);
      }
    });
    tx(baselineList);
  }

  const dbInstance = drizzleDb ?? drizzle(sqlite);
  migrate(dbInstance, { migrationsFolder });
}
