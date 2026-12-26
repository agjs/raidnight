import { asc } from "drizzle-orm";
import { describeError } from "../../src/clients/http/integration-errors";
import { hasText } from "../../src/clients/http/values.utils";
import { db } from "../../src/clients/postgres/connection";
import * as schema from "../../src/clients/postgres/schema";
import { createWclClient } from "../../src/clients/wcl/wcl-client";
import { type IWclApi } from "../../src/clients/wcl/wcl-client.types";
import { wclConfig } from "../../src/config/integrations";
import {
  codeFromInput,
  matchBoss,
  parseRankings,
  parseReportSummary,
} from "../../src/lib/wcl/wcl-map";
import { type IReportSummary } from "../../src/lib/wcl/wcl-map.types";

const NO_START_TIME = 0;

interface IBossRow {
  id: number;
  name: string;
  aliases: string[];
}

function startedText(summary: IReportSummary): string {
  return summary.startTime === NO_START_TIME
    ? "?"
    : new Date(summary.startTime).toISOString();
}

async function loadBosses(): Promise<IBossRow[]> {
  return db()
    .select({
      id: schema.bosses.id,
      name: schema.bosses.name,
      aliases: schema.bosses.aliases,
    })
    .from(schema.bosses)
    .orderBy(asc(schema.bosses.position));
}

function printFights(summary: IReportSummary, bosses: IBossRow[]): void {
  for (const fight of summary.fights) {
    const ours = matchBoss(fight.name, bosses);
    const label = ours === null ? "no boss of ours" : `our boss #${ours}`;

    console.log(
      `  fight "${fight.name}" (encounter ${fight.encounterId}) ${fight.kill ? "kill" : "wipe"}: ${label}`
    );
  }
}

/** How many characters were ranked on each encounter. */
function rankedCountsByEncounter(
  rankings: ReturnType<typeof parseRankings>
): Map<string, number> {
  const counts = new Map<string, number>();

  for (const ranking of rankings) {
    counts.set(
      ranking.encounterName,
      (counts.get(ranking.encounterName) ?? 0) + 1
    );
  }

  return counts;
}

async function printRankings(api: IWclApi, code: string): Promise<void> {
  try {
    const rankings = parseRankings(await api.reportRankings(code));
    const shape =
      rankings.length > 0 ? "" : " (shape not recognised or none served yet)";

    console.log(`rankings: ${rankings.length} rows${shape}`);

    for (const [name, count] of rankedCountsByEncounter(rankings)) {
      console.log(`  ${name}: ${count} characters ranked`);
    }
  } catch (err) {
    console.log(`rankings: not read (${describeError(err)})`);
  }
}

export async function check(argv: string[]): Promise<number> {
  const input = argv[0];
  const code = hasText(input) ? codeFromInput(input) : null;

  if (code === null || !hasText(code)) {
    console.error("usage: bun run wcl:check <report-code>");

    return 1;
  }

  const cfg = wclConfig();

  if (cfg === null) {
    console.error(
      "WCL_CLIENT_ID and WCL_CLIENT_SECRET are not set in .env: nothing to check."
    );

    return 1;
  }

  const api = createWclClient(cfg);

  try {
    await api.token();
    console.log(`host: ${cfg.host}`);
    console.log("token: ok");
    const summary = parseReportSummary(await api.reportSummary(code));

    console.log(
      `report ${summary.code}: "${summary.title}" started ${startedText(summary)}, ${summary.fights.length} boss fights, ${summary.actors.length} player actors`
    );
    printFights(summary, await loadBosses());
    await printRankings(api, code);

    return 0;
  } catch (err) {
    console.error(`check failed: ${describeError(err)}`);

    return 1;
  }
}

if (import.meta.main) {
  process.exit(await check(process.argv.slice(2)));
}
