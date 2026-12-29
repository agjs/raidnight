import type {
  IRecordNumbers,
  IRecordRow
} from "@/features/raid/Raid.record.types";
import { COPY } from "@/features/raid/components/RecordNumbers/RecordNumbers.constants";
import type { IRecordNumbersView } from "@/features/raid/components/RecordNumbers/RecordNumbers.types";
import type { IRecordTableRow } from "@/features/raid/components/RecordTable/index";

/** A player belongs with the healers when they healed more than they hurt. */
const isHealer = (row: IRecordRow): boolean => row.healing > row.damage;

function tableRow(
  row: IRecordRow,
  kind: "damage" | "healing"
): IRecordTableRow {
  return {
    key: row.key,
    player: row.player,
    amount: kind === "damage" ? row.damage : row.healing,
    rate: kind === "damage" ? row.dps : row.hps,
    taken: row.taken,
    deaths: row.deaths
  };
}

/** "Numbers cover 11 of 12 fights." */
export function coverText(metered: number, fights: number): string {
  return `Numbers cover ${String(metered)} of ${String(fights)} fights.`;
}

/** "Deaths cover 11 of 12 fights." */
export function deathsCoverText(counted: number, fights: number): string {
  return `Deaths cover ${String(counted)} of ${String(fights)} fights.`;
}

function rateText(fights: number, whole: boolean): string {
  if (whole) {
    return COPY.rateWhole;
  }

  return fights === 1 ? COPY.rateOne : COPY.rateBoss;
}

/**
 * Each player is in one table: with the healers when they healed more than they hurt, with the damage otherwise.
 * So nobody is listed by a number that is not their job. Deaths are shown only when a fight counted them: an
 * older addon, or a game that would not say, leaves them unknown, and unknown is not zero.
 */
export function toNumbersView(
  numbers: IRecordNumbers,
  whole: boolean
): IRecordNumbersView {
  if (numbers.metered === 0) {
    return {
      missing: numbers.fights === 1 ? COPY.noneOne : COPY.none,
      damage: [],
      healing: [],
      showDeaths: false,
      notes: []
    };
  }

  return {
    missing: null,
    damage: numbers.rows
      .filter((row) => !isHealer(row))
      .map((row) => tableRow(row, "damage")),
    healing: numbers.rows
      .filter(isHealer)
      .map((row) => tableRow(row, "healing")),
    showDeaths: numbers.deathFights > 0,
    notes: [
      ...(numbers.metered < numbers.fights
        ? [coverText(numbers.metered, numbers.fights)]
        : []),
      rateText(numbers.fights, whole),
      ...(numbers.deathFights > 0 && numbers.deathFights < numbers.fights
        ? [deathsCoverText(numbers.deathFights, numbers.fights)]
        : [])
    ]
  };
}
