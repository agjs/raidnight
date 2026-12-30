import { inArray } from "drizzle-orm";
import { REGIONS } from "../../src/clients/blizzard/blizzard-client.constants";
import {
  characterSlug,
  createBlizzardClient,
  isRegion,
} from "../../src/clients/blizzard/blizzard-client";
import {
  describeError,
  hasErrorKind,
} from "../../src/clients/http/integration-errors";
import { hasText, isObjectRecord } from "../../src/clients/http/values.utils";
import { db } from "../../src/clients/postgres/connection";
import * as schema from "../../src/clients/postgres/schema";
import { blizzardConfig } from "../../src/config/integrations";
import {
  matchItems,
  mappingSummary,
  parseEquipment,
  parseCompletedQuests,
  parseProfessions,
} from "../../src/lib/blizzard/blizzard-map";
import {
  type IBlizzardApi,
  type Region,
} from "../../src/clients/blizzard/blizzard-client.types";

const USAGE = `usage: bun run blizzard:check <${REGIONS.join("|")}> <first-name> <surname>`;

function describeKeys(raw: unknown): string {
  const keys = isObjectRecord(raw) ? Object.keys(raw) : [];

  return keys.length > 0 ? keys.join(", ") : "(none)";
}

/** Which of the equipped item ids are in our items table. */
async function knownItemIds(ids: number[]): Promise<Set<number>> {
  if (ids.length === 0) {
    return new Set<number>();
  }

  const rows = await db()
    .select({ id: schema.items.id })
    .from(schema.items)
    .where(inArray(schema.items.id, ids));

  return new Set(rows.map((row) => row.id));
}

/** Prints the equipped items and returns how many of them are in our items table. */
async function printEquipment(
  equipmentRaw: unknown
): Promise<{ unmatched: number }> {
  console.log(`equipment response keys: ${describeKeys(equipmentRaw)}`);

  const parsed = parseEquipment(equipmentRaw);
  const known = await knownItemIds(
    parsed.items.map((item) => item.blizzardItemId)
  );
  const rows = matchItems(parsed.items, known);
  const summary = mappingSummary(rows);

  console.log(
    `equipped items: ${rows.length} (matched to our items: ${summary.matched}, unmatched: ${summary.unmatched.length}, skipped as unreadable: ${parsed.skipped})`
  );

  for (const row of rows) {
    console.log(
      `  ${row.slot.padEnd(12)} ${String(row.blizzardItemId).padEnd(8)} ilvl ${String(row.itemLevel ?? "-").padEnd(4)} ${row.matched ? "matched" : "UNMATCHED"}  ${row.name}`
    );
  }

  return { unmatched: summary.unmatched.length };
}

async function printProfessions(
  api: IBlizzardApi,
  region: Region,
  first: string,
  surname: string
): Promise<void> {
  const professions = parseProfessions(
    await api.professions(region, first, surname)
  );
  const described = professions
    .map((profession) => {
      const skill =
        profession.skill === null
          ? ""
          : ` ${profession.skill}/${profession.maxSkill ?? "?"}`;

      return `${profession.name}${skill}`;
    })
    .join(", ");

  console.log(
    `professions: ${professions.length > 0 ? described : "(none read)"}`
  );
}

/** The raid entry chains need the finished quests: how many the answer lists, or that it holds no list. */
async function printQuests(
  api: IBlizzardApi,
  region: Region,
  first: string,
  surname: string
): Promise<void> {
  const quests = parseCompletedQuests(
    await api.completedQuests(region, first, surname)
  );

  console.log(
    `finished quests: ${quests === null ? "(no list in the answer)" : quests.size}`
  );
}

export async function check(argv: string[]): Promise<number> {
  const [region = "", first = "", surname = ""] = argv;

  if (
    !hasText(region) ||
    !hasText(first) ||
    !hasText(surname) ||
    !isRegion(region)
  ) {
    console.error(USAGE);

    return 1;
  }

  const cfg = blizzardConfig();

  if (cfg === null) {
    console.error(
      "BLIZZARD_CLIENT_ID and BLIZZARD_CLIENT_SECRET are not set in .env: nothing to check."
    );

    return 1;
  }

  const api = createBlizzardClient(cfg);

  console.log(
    `character slug: ${characterSlug(first, surname)} (namespace profile-forever-${region})`
  );

  try {
    await api.token();
    console.log("token: ok");
    const equipmentRaw = await api.equipment(region, first, surname);
    const { unmatched } = await printEquipment(equipmentRaw);

    await printProfessions(api, region, first, surname);
    await printQuests(api, region, first, surname);
    console.log(
      unmatched > 0
        ? "Unmatched ids are kept in character_equipment and do not count toward gear score."
        : "All equipped ids matched our items table."
    );

    return 0;
  } catch (err) {
    console.error(`check failed: ${describeError(err)}`);

    if (hasErrorKind(err, "not_found")) {
      console.error(
        "The character may be under level 10 or not logged out since its last change."
      );
    }

    return 1;
  }
}

if (import.meta.main) {
  process.exit(await check(process.argv.slice(2)));
}
