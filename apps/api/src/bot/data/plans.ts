import { and, eq } from "drizzle-orm";
import { type ICharacterRow, ROLE_LABEL } from "../../api/raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { ROLES } from "../../lib/roles/roles.constants";
import { type IPlanView } from "../messages/spots.types";
import { isPresent } from "../core/text";
import { type IRaidInfo } from "./data.types";
import { raidInfo } from "./raids";

type IBossInfo = IRaidInfo["bosses"][number];
interface IPlanEntry {
  bossId: number;
  role: string;
}

// The player's line for a raid: role, the bosses they play and sit, and guide links. Null when not on the roster.
export async function planFor(
  raidId: string,
  character: ICharacterRow
): Promise<IPlanView | null> {
  const info = await raidInfo(raidId);

  if (!info) {
    return null;
  }

  const entries = await db()
    .select()
    .from(schema.planEntries)
    .where(
      and(
        eq(schema.planEntries.raidId, raidId),
        eq(schema.planEntries.characterId, character.id)
      )
    );

  return entries.length === 0
    ? null
    : planView(info.bosses, entries, character);
}

/*
 * Splits the raid's bosses into the ones the player plays and the ones they sit, and names the role from what
 * they play. A boss with no entry, or an entry marked "out", is a boss they sit.
 */
export function planView(
  bosses: IBossInfo[],
  entries: IPlanEntry[],
  character: ICharacterRow
): IPlanView {
  const playedBosses = bosses.filter((boss) => isPlayed(boss, entries));
  const sitBosses = bosses.filter((boss) => !isPlayed(boss, entries));
  const roles = new Set(
    playedBosses.map((boss) => roleOfBoss(boss, entries)).filter(isNotNull)
  );
  const role =
    roles.size > 0
      ? [...roles].map(roleLabel).join(" / ")
      : ROLE_LABEL[character.mainRole];

  return {
    role,
    play: playedBosses.map((boss) => boss.name),
    sit: sitBosses.map((boss) => boss.name),
    guides: playedBosses.flatMap((boss) =>
      isPresent(boss.guide) ? [{ boss: boss.name, url: boss.guide }] : []
    ),
  };
}

function entryOf(
  boss: IBossInfo,
  entries: IPlanEntry[]
): IPlanEntry | undefined {
  return entries.find((entry) => entry.bossId === boss.id);
}

function isPlayed(boss: IBossInfo, entries: IPlanEntry[]): boolean {
  const entry = entryOf(boss, entries);

  return entry !== undefined && entry.role !== "out";
}

function roleOfBoss(boss: IBossInfo, entries: IPlanEntry[]): string | null {
  return entryOf(boss, entries)?.role ?? null;
}

function isNotNull(value: string | null): value is string {
  return value !== null;
}

// The label of a role the planner knows; anything else is shown as it was stored.
function roleLabel(role: string): string {
  const known = ROLES.find((candidate) => candidate === role);

  return known === undefined ? role : ROLE_LABEL[known];
}
