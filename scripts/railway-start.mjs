import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { drizzle } from "drizzle-orm/better-sqlite3";
import {
  ensureSqliteMigrated,
  openConfiguredSqlite,
  resolveMediaUploadsRoot,
  resolveSqliteDbPath,
} from "../src/db/bootstrap.mjs";

function prepareRuntimeStorage() {
  const dbPath = resolveSqliteDbPath();
  const uploadsRoot = resolveMediaUploadsRoot();
  fs.mkdirSync(uploadsRoot, { recursive: true });

  const migrationsFolder = path.join(process.cwd(), "drizzle");
  const sqlite = openConfiguredSqlite(dbPath);
  try {
    const db = drizzle(sqlite);
    ensureSqliteMigrated(sqlite, db, migrationsFolder);
    console.log(`[railway-start] Database SQLite siap: ${dbPath}`);
    console.log(`[railway-start] Direktori unggahan media: ${uploadsRoot}`);
  } finally {
    sqlite.close();
  }
}

prepareRuntimeStorage();

const port = process.env.PORT?.trim() || "3000";
const nextBin = path.join(process.cwd(), "node_modules", "next", "dist", "bin", "next");

const child = spawn(process.execPath, [nextBin, "start", "-H", "0.0.0.0", "-p", port], {
  stdio: "inherit",
  env: process.env,
});

for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, () => {
    if (!child.killed) {
      child.kill(sig);
    }
  });
}

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
