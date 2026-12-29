import { plural } from "@/lib/format/format";

import type { IRecordBoss } from "@/features/raid/Raid.record.types";
import { clockTime } from "@/features/raid/Raid.record.utils";
import { COPY } from "@/features/raid/components/RecordBosses/RecordBosses.constants";

/** The deaths of a boss's fights, when a fight counted them and there were any. Unknown deaths say nothing. */
function deathsNote(boss: IRecordBoss): string[] {
  return boss.numbers.deathFights > 0 && boss.deaths > 0
    ? [plural(boss.deaths, "death", "deaths")]
    : [];
}

/**
 * What a boss's row says under its name: how long the kill took, with the tries when it took more than one and
 * the deaths of all its tries when they were counted. A boss that did not die says so, with its tries.
 */
export function bossNote(boss: IRecordBoss): string {
  const tries = plural(boss.tries, "try", "tries");

  if (boss.killSeconds === null) {
    return [COPY.notKilled, tries, ...deathsNote(boss)].join(COPY.separator);
  }

  return [
    ...(boss.tries > 1 ? [tries] : []),
    clockTime(boss.killSeconds),
    ...deathsNote(boss)
  ].join(COPY.separator);
}
