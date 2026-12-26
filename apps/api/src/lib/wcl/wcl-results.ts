import {
  type IRankedRow,
  type IReportSummary,
  type IBossRef,
  type IRosterChar,
  type ILogRow,
} from "./wcl-map.types";
import { matchBoss, matchCharacter } from "./wcl-match";

export interface IBossResults {
  rows: ILogRow[];
  unmatchedEncounters: string[];
  unmatchedNames: string[];
}

// Per-boss, per-character rows for the roster, plus what could not be matched (kept for the check command).
export function bossResults(
  summary: IReportSummary,
  rankings: IRankedRow[],
  bosses: IBossRef[],
  roster: IRosterChar[]
): IBossResults {
  const killedNames = new Set(
    summary.fights
      .filter((fight) => fight.kill)
      .map((fight) => fight.name.toLowerCase())
  );
  const unmatchedEncounters = new Set(
    summary.fights
      .filter((fight) => matchBoss(fight.name, bosses) === null)
      .map((fight) => fight.name)
  );
  const unmatchedNames = new Set<string>();
  const rows = new Map<string, ILogRow>();

  for (const ranking of rankings) {
    const bossId = matchBoss(ranking.encounterName, bosses);

    if (bossId === null) {
      unmatchedEncounters.add(ranking.encounterName);
      continue;
    }

    const characterId = matchCharacter(ranking.name, roster);

    if (characterId === null) {
      unmatchedNames.add(ranking.name);
      continue;
    }

    const key = `${bossId}:${characterId}`;

    // a character can appear twice for one boss (several pulls); keep the better rank
    if (!isBetterRank(rows.get(key), ranking.rankPercent)) {
      rows.set(key, logRowOf(bossId, characterId, ranking, killedNames));
    }
  }

  return {
    rows: [...rows.values()],
    unmatchedEncounters: [...unmatchedEncounters].sort(),
    unmatchedNames: [...unmatchedNames].sort(),
  };
}

// True when the row already kept has a rank at least as good as the new one.
function isBetterRank(
  existing: ILogRow | undefined,
  rankPercent: number | null
): boolean {
  return (
    existing !== undefined &&
    (existing.rankPercent ?? -1) >= (rankPercent ?? -1)
  );
}

function logRowOf(
  bossId: number,
  characterId: string,
  ranking: IRankedRow,
  killedNames: Set<string>
): ILogRow {
  return {
    bossId,
    characterId,
    kill: killedNames.has(ranking.encounterName.toLowerCase()),
    rankPercent:
      ranking.rankPercent === null ? null : Math.round(ranking.rankPercent),
    dps: ranking.amount === null ? null : Math.round(ranking.amount),
  };
}
