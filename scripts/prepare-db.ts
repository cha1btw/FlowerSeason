import { runMigrations } from "../lib/db/migrate.ts";

if (process.env.DATABASE_URL) {
  await runMigrations(process.env.DATABASE_URL);
  await import("./update-december-2026-program.ts");
  await import("./update-december-2026-availability.ts");
} else {
  console.log("DATABASE_URL is not configured; database preparation skipped.");
}
