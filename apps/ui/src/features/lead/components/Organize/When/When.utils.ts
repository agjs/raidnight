import type { IRaidInfo, IStartCount } from "@/lib/raid/Raid.types";
import { longDate } from "@/lib/time/dates";

import {
  QUARTER_MS,
  WHEN_COPY
} from "@/features/lead/components/Organize/Organize.constants";
import type {
  IRichPart,
  IStartRow,
  IWhenNoteInput
} from "@/features/lead/components/Organize/Organize.types";
import {
  boldPart,
  plainPart
} from "@/features/lead/components/Organize/Organize.utils";

/** The count for the quarter of an hour a picked time falls in: a raid at 22:30 is counted as one at 22:30. */
export function startRowAt(
  quarters: IStartCount[],
  value: number
): IStartRow | undefined {
  return quarters.find(
    (quarter) => quarter.start <= value && value < quarter.start + QUARTER_MS
  );
}

/** Who already has a raid at this hour, or an empty text when nobody does. */
export function takenText(row: IStartRow | undefined): string {
  return row?.taken ?? "";
}

/** The raid's date and time in bold, then what it means for the players. */
export function whenState(
  raid: IRaidInfo,
  started: boolean,
  confirmed: boolean
): IRichPart[] {
  if (!started && !confirmed) {
    return [boldPart(WHEN_COPY.noTimeSet), plainPart(WHEN_COPY.pickDateTime)];
  }

  const when = boldPart(`${longDate(raid.date)}, ${raid.start}`);

  if (started) {
    return [when, plainPart(WHEN_COPY.raidStarted)];
  }

  return [when, plainPart(WHEN_COPY.playersTold)];
}

/** The quiet line under the section title: what moving the raid does. Nothing once the raid has started. */
export function whenHow(started: boolean, confirmed: boolean): string | null {
  if (started) {
    return null;
  }

  if (confirmed) {
    return WHEN_COPY.howConfirmed;
  }

  return WHEN_COPY.howUnconfirmed;
}

/** The line in the footer about the time being picked. */
export function whenNote(input: IWhenNoteInput): string {
  if (!input.changed) {
    return input.confirmed ? WHEN_COPY.pickAnother : WHEN_COPY.pickDate;
  }

  if (input.past) {
    return WHEN_COPY.timePassed;
  }

  const taken = takenText(input.row);

  if (taken.length > 0) {
    return `${taken} ${WHEN_COPY.isOnThen}`;
  }

  const usual =
    input.row !== undefined && input.pool > 0
      ? `${String(input.row.free)} of ${String(input.pool)} ${WHEN_COPY.usuallyFree} `
      : "";
  const consequence = input.confirmed
    ? WHEN_COPY.everyoneAskedAgain
    : WHEN_COPY.playersToldAtOnce;

  return `${usual}${consequence}`;
}
