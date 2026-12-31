import { formatInt } from "@/lib/format/format";
import type { ClassName } from "@/lib/game/Game.types";
import { CLASSES } from "@/lib/game/classes";

import type {
  IRaidRecord,
  IRaidRecordBody,
  IRecordNumbers,
  IRecordPlayer
} from "@/features/raid/Raid.record.types";
import { awardHowOf } from "@/features/raid/Raid.utils";

const NOBODY: IRecordPlayer = { name: "", cls: null, characterId: null };

function classOf(cls: string | null): ClassName | null {
  return CLASSES.find((known) => known === cls) ?? null;
}

function toNumbers(
  numbers: IRaidRecordBody["whole"],
  players: IRecordPlayer[]
): IRecordNumbers {
  return {
    fights: numbers.fights,
    metered: numbers.metered,
    deathFights: numbers.deathFights,
    rows: numbers.rows.map(({ player, ...row }) => ({
      ...row,
      key: String(player),
      player: players[player] ?? NOBODY
    }))
  };
}

export function toRaidRecord(body: IRaidRecordBody): IRaidRecord {
  const players = body.players.map((player) => ({
    ...player,
    cls: classOf(player.cls)
  }));

  return {
    hasReport: body.hasReport,
    night: body.night,
    whole: toNumbers(body.whole, players),
    bosses: body.bosses.map((boss) => ({
      ...boss,
      numbers: toNumbers(boss.numbers, players)
    })),
    loot: body.loot.map(({ playerName, characterId, cls, how, ...award }) => ({
      ...award,
      how: awardHowOf(how),
      player: { name: playerName, cls: classOf(cls), characterId }
    }))
  };
}

const MILLION = 1_000_000;
const THOUSAND = 1000;

/** An amount in as few digits as say it: `1.24M`, `812k`, `8.1k`, `950`. */
export function compactAmount(amount: number): string {
  if (amount >= MILLION) {
    return `${(amount / MILLION).toFixed(2)}M`;
  }

  if (amount >= 10 * THOUSAND) {
    return `${String(Math.round(amount / THOUSAND))}k`;
  }

  if (amount >= THOUSAND) {
    return `${(amount / THOUSAND).toFixed(1)}k`;
  }

  return formatInt(amount);
}

const two = (value: number): string => String(value).padStart(2, "0");

/** A length of time as a clock reads it: `4:32`, and `1:48:54` from an hour up. */
export function clockTime(seconds: number): string {
  const whole = Math.max(0, Math.round(seconds));
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const rest = two(whole % 60);

  return hours > 0
    ? `${String(hours)}:${two(minutes)}:${rest}`
    : `${String(minutes)}:${rest}`;
}
