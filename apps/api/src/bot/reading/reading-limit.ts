import {
  READS_PER_WINDOW,
  READS_PER_DAY,
  ALL_READS_PER_DAY,
} from "./reading-limit.constants";
import { type IReadingLimiter } from "./reading-limit.types";

export const WINDOW_MS = 10 * 60_000;

const DAY_MS = 24 * 3_600_000;

export interface IReadingLimits {
  perWindow?: number;
  perDay?: number;
  allPerDay?: number;
}

// Counts the model reads per player and for everyone together; a read past a limit is refused, not queued.
export function readingLimiter(limits: IReadingLimits = {}): IReadingLimiter {
  const perWindow = limits.perWindow ?? READS_PER_WINDOW;
  const perDay = limits.perDay ?? READS_PER_DAY;
  const allPerDay = limits.allPerDay ?? ALL_READS_PER_DAY;
  const readsByUser = new Map<string, number[]>();
  let readsByEveryone: number[] = [];

  return {
    take(userId, nowMs) {
      const dayAgo = nowMs - DAY_MS;

      readsByEveryone = readsByEveryone.filter((at) => at > dayAgo);
      const mine = (readsByUser.get(userId) ?? []).filter((at) => at > dayAgo);
      const allowed =
        readsByEveryone.length < allPerDay &&
        mine.length < perDay &&
        mine.filter((at) => at > nowMs - WINDOW_MS).length < perWindow;

      if (allowed) {
        mine.push(nowMs);
        readsByEveryone.push(nowMs);
      }

      if (mine.length > 0) {
        readsByUser.set(userId, mine);
      } else {
        readsByUser.delete(userId);
      }

      return allowed;
    },
  };
}
