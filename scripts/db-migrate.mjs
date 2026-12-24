import path from "node:path";
import { drizzle } from "drizzle-orm/better-sqlite3";
import {
  ensureSqliteMigrated,
  openConfiguredSqlite,
  resolveMediaUploadsRoot,
  resolveSqliteDbPath,
} from "../src/db/bootstrap.mjs";

const dbPath = resolveSqliteDbPath();
const uploadsRoot = resolveMediaUploadsRoot();
const migrationsFolder = path.join(process.cwd(), "drizzle");

const sqlite = openConfiguredSqlite(dbPath);
try {
  const db = drizzle(sqlite);
  ensureSqliteMigrated(sqlite, db, migrationsFolder);
  const tableCount = sqlite
    .prepare("SELECT count(*) AS cnt FROM sqlite_master WHERE type = 'table'")
    .get();
  console.log(
    `[db:migrate] SQLite siap di ${dbPath} (${tableCount?.cnt ?? 0} tabel), folder unggahan: ${uploadsRoot}`
  );
} finally {
  sqlite.close();
}
