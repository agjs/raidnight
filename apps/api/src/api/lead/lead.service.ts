import { eq } from "drizzle-orm";

import { candidateTable, refreshRoster } from "./lead-roster.service";
import { settleRaid } from "./lead-settle.service";
import {
  ASSUMED_HOURS,
  PLAIN_EVENING_HOUR,
  SETTLE_HOURS,
} from "./lead.constants";
import {
  announceRaid,
  mustStartBefore,
  type RaidRow,
  settingsOf,
} from "../raids";
import { type IProposalInput } from "./lead.types";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { requireFirst } from "../../lib/collections/require";
import { ApiErrors } from "../../lib/errors";
import { DEFAULT_MINIMUMS } from "../../lib/priorities/priorities.constants";
import { BUILTIN_PRESETS } from "../../lib/priorities/priorities";
import { autoEndMs } from "../../lib/raid-span/raid-span";
import { reserveRules } from "../../lib/reserves/reserves";
import { HOUR_MS } from "../../lib/time/time.constants";
import { nowMs } from "../../lib/time/now";
import { enqueue } from "../../queues/runner";

/** Books what happens around a raid's start by itself: the reminders, the reserves lock and the end of the night. */
export async function bookRaidJobs(raid: RaidRow, start: number) {
  // jobs booked for an earlier time stay in the queue; each checks the raid's real time when it runs
  await enqueue(
    "reminder",
    { raidId: raid.id, when: "24h" },
    new Date(start - 24 * HOUR_MS)
  );
  await enqueue(
    "reminder",
    { raidId: raid.id, when: "1h" },
    new Date(start - HOUR_MS)
  );
  // a leader ends the raid; this job ends one that nobody ended, once the grace after its planned end has passed
  await enqueue(
    "attendance-ask",
    { raidId: raid.id },
    new Date(autoEndMs({ ...raid, startsAt: new Date(start) }))
  );
  await enqueue("reserves-final", { raidId: raid.id }, new Date(start));
}

/*
 * Sets a raid's start. A proposed raid becomes confirmed; a confirmed one that has not started is moved, and since
 * a yes for one evening is not a yes for another, the answers are cleared and everyone is asked again.
 * A later night of a raid asks the players of the night before first; moved, it asks everyone at once.
 * Either way reminders and the attendance question are booked for the new time and the players are told.
 */
export async function confirmRaid(raid: RaidRow, startsAt: Date | null) {
  if (raid.status !== "proposed" && raid.status !== "confirmed") {
    throw ApiErrors.conflict("this raid cannot be given a time");
  }

  const current = nowMs();
  const start = (startsAt ?? raid.startsAt).getTime();
  const moved = raid.status === "confirmed";

  if (moved && raid.startsAt.getTime() <= current) {
    throw ApiErrors.conflict("this raid has already started");
  }

  if (moved && start === raid.startsAt.getTime()) {
    return { startsAt: new Date(start).toISOString() };
  }

  if (start <= current) {
    throw ApiErrors.badRequest("the start must be in the future");
  }

  const before = await mustStartBefore(raid);

  if (before !== null && start >= before.getTime()) {
    throw ApiErrors.conflict(
      "the raid resets before then and its dead bosses come back; start a new raid instead"
    );
  }

  const askOthersAt = moved ? null : raid.firstAskUntil;

  // a new time starts the plan over: nothing is settled for an evening nobody has answered for
  await db().transaction(async (tx) => {
    await tx
      .update(schema.scheduledRaids)
      .set({
        status: "confirmed",
        startsAt: new Date(start),
        confirmedAt: new Date(current),
        ...(moved ? { movedAt: new Date(current) } : {}),
        settledAt: null,
        firstAskUntil: askOthersAt,
      })
      .where(eq(schema.scheduledRaids.id, raid.id));

    if (moved) {
      await tx
        .delete(schema.raidAnswers)
        .where(eq(schema.raidAnswers.raidId, raid.id));
    }
  });

  await bookRaidJobs(raid, start);

  const confirmed = {
    ...raid,
    startsAt: new Date(start),
    status: "confirmed" as const,
    settledAt: null,
    firstAskUntil: askOthersAt,
  };

  if (askOthersAt !== null) {
    await enqueue("ask-others", { raidId: raid.id }, askOthersAt);
  }

  await announceRaid(confirmed, "raid-confirmed");
  // Reserves are open from confirmation until the raid starts: the confirmation message itself says so.
  await refreshRoster(confirmed);
  /*
   * The line-up settles a day before the start. A raid started later than that settles at once: every yes from
   * then on takes an open place straight away, and nobody is moved afterwards.
   */
  const settleAt = start - SETTLE_HOURS * HOUR_MS;

  if (settleAt <= nowMs()) {
    await settleRaid(confirmed);
  } else {
    await enqueue("settle", { raidId: raid.id }, new Date(settleAt));
  }

  return { startsAt: new Date(start).toISOString() };
}

// Stores a proposed raid. Its first start is a week out; the real start is set before players hear of it.
async function insertProposal(
  input: IProposalInput,
  raidKey: string,
  lengthHours: number,
  startsAt: Date
): Promise<RaidRow> {
  const balanced = requireFirst(BUILTIN_PRESETS, "the Balanced preset");
  // the community's reserve rules as they are now; a later change to them reaches every raid not yet started
  const rules = reserveRules(await settingsOf(input.communityId));

  return requireFirst(
    await db()
      .insert(schema.scheduledRaids)
      .values({
        communityId: input.communityId,
        raidKey,
        startsAt,
        lengthHours,
        lengthKnown: input.lengthHours !== null,
        status: "proposed",
        leaderUserId: input.leaderUserId,
        options: input.options,
        presetSlug: "balanced",
        reserveLimit: rules.reserveLimit,
        reservePerItem: rules.reservePerItem,
        priorities: {
          weights: { ...balanced.weights },
          minimums: { ...DEFAULT_MINIMUMS, gearMin: input.gearMin },
        },
      })
      .returning(),
    "made"
  );
}

export async function proposeRaid(input: IProposalInput) {
  const [def] = await db()
    .select({ key: schema.raids.key })
    .from(schema.raids)
    .where(eq(schema.raids.key, input.raidKey));

  if (def === undefined) {
    throw ApiErrors.badRequest("unknown raid");
  }

  const lengthHours = input.lengthHours ?? ASSUMED_HOURS;
  const weekOut = new Date(nowMs() + 7 * 24 * HOUR_MS);

  /*
   * The leader picked the time while starting it: the raid is confirmed at once and players hear of it once.
   */
  if (input.startsAt !== null && input.startsAt !== undefined) {
    const made = await insertProposal(input, def.key, lengthHours, weekOut);

    await confirmRaid(made, new Date(input.startsAt));

    return { raidId: made.id };
  }

  /*
   * The proposed time is a real evening, never "a week from this minute": the best-ranked start, or an ordinary
   * evening when nobody has said when they are free yet.
   */
  const startsAt = await proposedStart(
    {
      communityId: input.communityId,
      raidKey: def.key,
      lengthHours,
      startsAt: weekOut,
    },
    input.leaderTz
  );
  const row = await insertProposal(input, def.key, lengthHours, startsAt);

  await announceRaid(row, "raid-proposed");

  return { raidId: row.id };
}

// The start to propose: the best-ranked evening that has someone free, else the first ordinary evening from 48 hours on.
async function proposedStart(
  raid: Pick<RaidRow, "communityId" | "raidKey" | "lengthHours" | "startsAt">,
  leaderTz: string | null
): Promise<Date> {
  const table = await candidateTable(raid, leaderTz);
  const best = table.rows.at(0);

  if (best !== undefined && best.free > 0) {
    return new Date(best.start);
  }

  const hourIn = new Intl.DateTimeFormat("en-GB", {
    timeZone: table.timeZone,
    hour: "2-digit",
    hourCycle: "h23",
  });
  const soonest = nowMs() + 48 * HOUR_MS;
  const plain = table.rows
    .map((row) => row.start)
    .sort((first, second) => first - second)
    .find(
      (time) =>
        time >= soonest && Number(hourIn.format(time)) === PLAIN_EVENING_HOUR
    );

  return new Date(plain ?? best?.start ?? raid.startsAt.getTime());
}
