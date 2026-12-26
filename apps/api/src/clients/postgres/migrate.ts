import { migrate } from "drizzle-orm/postgres-js/migrator";
import { fileURLToPath } from "node:url";
import { connect } from "./connection";
import { env, databaseName } from "../../config/env";
import { logger } from "../../config/logger";

// The migration files live in apps/api/migrations, next to src.
const MIGRATIONS_FOLDER = fileURLToPath(
  new URL("../../../migrations", import.meta.url)
);

export async function migrateDatabase(url: string = env.DATABASE_URL) {
  const { client, db } = connect(url);

  try {
    await migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
  } finally {
    await client.end();
  }
}

if (import.meta.main) {
  await migrateDatabase();
  logger.info("migrations applied", {
    event: "db.migrations.applied",
    database: databaseName(env.DATABASE_URL),
  });
}
