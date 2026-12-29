import { plural } from "@/lib/format/format";

import type { IRecordBoss } from "@/features/raid/Raid.record.types";
import { clockTime } from "@/features/raid/Raid.record.utils";
import { COPY } from "@/features/raid/components/RecordBosses/RecordBosses.constants";

/**
 * What a boss's row says under its name: how long the kill took, with the tries when it took more than one and
 * the deaths when there were any. A boss that did not die says so, with its tries.
 */
export function bossNote(boss: IRecordBoss): string {
  const tries = plural(boss.tries, "try", "tries");

  if (boss.killSeconds === null) {
    return [COPY.notKilled, tries].join(COPY.separator);
  }

  return [
    ...(boss.tries > 1 ? [tries] : []),
    clockTime(boss.killSeconds),
    ...(boss.deaths > 0 ? [plural(boss.deaths, "death", "deaths")] : [])
  ].join(COPY.separator);
}
