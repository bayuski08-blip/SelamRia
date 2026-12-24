import path from "node:path";
import { defineConfig } from "drizzle-kit";

function resolveCliDbUrl(): string {
  const raw = process.env.DATABASE_URL?.trim();
  if (raw) {
    return raw.startsWith("file:") ? raw.slice("file:".length) : raw;
  }
  const mount = process.env.RAILWAY_VOLUME_MOUNT_PATH?.trim();
  if (mount) {
    return path.join(mount, "selamria.db");
  }
  return "./data/selamria.db";
}

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "sqlite",
  dbCredentials: {
    url: resolveCliDbUrl(),
  },
});
