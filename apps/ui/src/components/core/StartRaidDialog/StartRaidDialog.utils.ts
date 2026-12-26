import type { IStartOptions } from "@/lib/raid/Raid.types";

import { COPY } from "@/components/core/StartRaidDialog/StartRaidDialog.constants";
import type {
  IStartRaidLength,
  IStartRaidOption
} from "@/components/core/StartRaidDialog/StartRaidDialog.types";

type StartRow = IStartOptions["rows"][number];

function isOpenRow(row: StartRow): boolean {
  return row.taken === null || row.taken === undefined || row.taken === "";
}

/** The best evening: the first open time with free places, else the first open time, else nothing. */
export function pickStartTime(options: IStartOptions): number | null {
  const withRoom = options.rows.find((row) => isOpenRow(row) && row.free > 0);

  if (withRoom !== undefined) {
    return withRoom.start;
  }

  const open = options.rows.find((row) => isOpenRow(row));

  if (open !== undefined) {
    return open.start;
  }

  return null;
}

/** Keeps the leader's time while it is still offered; otherwise falls back to the best evening. */
export function keepOrPickStartTime(
  current: number | null,
  options: IStartOptions
): number | null {
  const stillOffered =
    current !== null &&
    options.rows.some((row) => row.start === current && isOpenRow(row));

  if (stillOffered) {
    return current;
  }

  return pickStartTime(options);
}

export function submitLabel(
  isRaidChosen: boolean,
  when: string | null
): string {
  if (isRaidChosen && when !== null) {
    return `${COPY.createPrefix}${when}`;
  }

  if (isRaidChosen) {
    return COPY.pickTime;
  }

  return COPY.pickRaid;
}

export function lengthNote(hours: number | null): string {
  if (hours === null) {
    return COPY.lengthUnknown;
  }

  return `${COPY.lengthKnown} ${String(hours)} hours.`;
}

export function raidSizeLine(size: number, bosses: number): string {
  const bossWord = bosses === 1 ? COPY.boss : COPY.bosses;

  return `${String(size)} ${COPY.players} · ${String(bosses)} ${bossWord}`;
}

export function buildRaidOption(
  raid: { key: string; name: string; size: number; bosses: number },
  selectedKey: string | null,
  onPick: (key: string) => void
): IStartRaidOption {
  const isOn = raid.key === selectedKey;

  return {
    key: raid.key,
    name: raid.name,
    sizeLine: raidSizeLine(raid.size, raid.bosses),
    heroSrc: `/hero-${encodeURIComponent(raid.key)}.jpg`,
    isOn,
    onSelect: () => {
      onPick(raid.key);
    }
  };
}

export function buildLengthOption(
  label: string,
  hours: number | null,
  selectedHours: number | null,
  onPick: (hours: number | null) => void
): IStartRaidLength {
  const isOn = hours === selectedHours;

  return {
    label,
    isOn,
    onSelect: () => {
      onPick(hours);
    }
  };
}
