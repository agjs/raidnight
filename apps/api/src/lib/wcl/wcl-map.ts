import { requireFirst } from "../collections/require";
import type { IReportRef } from "./wcl-map.types";

export {
  attendedFromActors,
  matchBoss,
  matchCharacter,
  nameKeys,
} from "./wcl-match";
export { bossResults } from "./wcl-results";
export {
  parseRankings,
  parseRecentReports,
  parseReportSummary,
} from "./wcl-parse";

const REPORT_WINDOW_SLACK_MS = 2 * 3_600_000;

/*
 * Among the reports a character recently made, the ones that overlap the raid window (two hours of slack).
 * Exactly one distinct report is the answer; none or several is not guessed.
 */
export function pickReport(
  reports: IReportRef[],
  windowStart: number,
  windowEnd: number
): { code: string } | { ambiguous: string[] } | null {
  const hits = [
    ...new Set(
      reports
        .filter((report) => overlapsWindow(report, windowStart, windowEnd))
        .map((report) => report.code)
    ),
  ];

  if (hits.length === 0) {
    return null;
  }

  if (hits.length === 1) {
    return { code: requireFirst(hits, "the matching report") };
  }

  return { ambiguous: hits };
}

function overlapsWindow(
  report: IReportRef,
  windowStart: number,
  windowEnd: number
): boolean {
  return (
    report.endTime >= windowStart - REPORT_WINDOW_SLACK_MS &&
    report.startTime <= windowEnd + REPORT_WINDOW_SLACK_MS
  );
}

// Average rank of a character's boss results, as the factor 0 to 1. No results: 0 (same as before logs).
export function logsFactor(rankPercents: number[]): number {
  if (rankPercents.length === 0) {
    return 0;
  }

  const total = rankPercents.reduce((sum, rank) => sum + rank, 0);

  return Math.max(0, Math.min(1, total / rankPercents.length / 100));
}

const REPORT_CODE_PATTERN = /^[A-Za-z0-9]{8,32}$/;
const REPORT_LINK_PATTERN = /\/reports\/([A-Za-z0-9]+)/;

// Accepts a bare code or a pasted link (https://.../reports/<code>). Returns the code or null.
export function codeFromInput(input: string): string | null {
  const trimmed = input.trim();
  const code = REPORT_LINK_PATTERN.exec(trimmed)?.[1] ?? trimmed;

  return REPORT_CODE_PATTERN.test(code) ? code : null;
}
