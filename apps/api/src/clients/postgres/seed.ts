import { db, closeDb } from "./connection";
import { logger } from "../../config/logger";
import { env, databaseName } from "../../config/env";
import { BUILTIN_PRESETS } from "../../lib/priorities/priorities";
import {
  writeBestInSlot,
  writeBuiltinPresets,
  writeStatWeights,
} from "./seed/game-data.catalog";
import { writeRaids, type ILog } from "./seed/game-data.raids";
import {
  readBisFile,
  readLootFile,
  readRaidsFile,
  readStatWeightsFile,
} from "./seed/game-data.read";

export { DATA_DIR } from "./seed/game-data.read";

function logSeedProgress(message: string): void {
  logger.info(message, { event: "seed.game_data.progress" });
}

/** Loads the game data files into the database: raids, bosses, loot, stat weights, best-in-slot and presets. */
export async function seedGameData(log: ILog = logSeedProgress): Promise<void> {
  const raids = readRaidsFile();
  const loot = readLootFile();
  const statWeights = readStatWeightsFile();
  const bisSpecs = readBisFile();

  await db().transaction(async (tx) => {
    await writeRaids(tx, raids, loot, log);
    await writeStatWeights(tx, statWeights, log);
    await writeBestInSlot(tx, bisSpecs, log);
    await writeBuiltinPresets(tx);
  });

  log(
    `items in data: ${Object.keys(loot.items).length}, built-in presets: ${BUILTIN_PRESETS.length}`
  );
}

if (import.meta.main) {
  await seedGameData();
  await closeDb();
  logger.info("game data seeded", {
    event: "seed.game_data.done",
    database: databaseName(env.DATABASE_URL),
  });
}
