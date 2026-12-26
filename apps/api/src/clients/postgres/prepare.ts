import postgres from "postgres";
import { closeDb } from "./connection";
import { migrateDatabase } from "./migrate";
import { seedGameData } from "./seed";
import { env, databaseName } from "../../config/env";
import { logger } from "../../config/logger";

// Any fixed number; it only has to be the same in every container of this app.
const LOCK = 727_001;

const lockClient = postgres(env.DATABASE_URL, {
  max: 1,
  onnotice: () => undefined,
});

try {
  await lockClient`select pg_advisory_lock(${LOCK})`;
  await migrateDatabase();
  logger.info("migrations applied", {
    event: "db.migrations.applied",
    database: databaseName(env.DATABASE_URL),
  });
  await seedGameData();
  await closeDb();
  logger.info("game data seeded", {
    event: "db.game_data.seeded",
    database: databaseName(env.DATABASE_URL),
  });
} finally {
  // ending the connection gives the lock back even if a step failed
  await lockClient.end();
}
