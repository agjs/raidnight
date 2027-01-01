import { Type } from "@sinclair/typebox";
import { t } from "elysia";

/*
 * Request and response shapes of the lead routes. The web client is generated from these, so each response must
 * match what its service returns; a schema that rejects a real response is the schema's bug.
 */

export const ErrorBody = t.Object({ error: t.String() });

// Error statuses the lead routes answer with: the viewer is not signed in or not allowed, or a service refused.
export const LEAD_ERRORS = {
  400: ErrorBody,
  401: ErrorBody,
  403: ErrorBody,
  404: ErrorBody,
  409: ErrorBody,
} as const;

export const MINIMUMS = t.Object({
  gearMin: t.Nullable(t.Number()),
  noShowsAllowed: t.Nullable(t.Number()),
  longestWaitSpots: t.Number({ minimum: 0, maximum: 10 }),
});

export const WEIGHTS = t.Record(t.String(), t.Number());

export const PIN = t.Nullable(t.Union([t.Literal("in"), t.Literal("out")]));

export const ATTENDANCE_RESULT = t.Union([
  t.Literal("attended"),
  t.Literal("late"),
  t.Literal("cancelled_in_time"),
  t.Literal("no_show"),
]);

export const RAID_STATUS_TO_RESTORE = t.Union([
  t.Literal("proposed"),
  t.Literal("confirmed"),
]);

export const NEEDS = t.Object({
  tank: t.Number(),
  healer: t.Number(),
  damage: t.Number(),
});

export const OkResponse = t.Object({ ok: t.Boolean() });

export const PlayerListResponse = t.Array(
  t.Object({
    characterId: t.String(),
    userId: t.String(),
    name: t.String(),
    surname: t.String(),
    cls: t.String(),
    spec: t.String(),
    role: t.Optional(t.String()),
    standing: t.String(),
    pinned: t.Nullable(t.String()),
    you: t.Boolean(),
    owner: t.Boolean(),
    attended: t.Number(),
    of: t.Number(),
    noShows: t.Number(),
    benched: t.Number(),
    lateCancels: t.Number(),
    gear: t.Nullable(t.Number()),
  })
);

export const PinResponse = t.Object({ ok: t.Boolean(), pinned: PIN });

export const LeadSettingsResponse = t.Record(
  t.String(),
  t.Union([t.Number(), t.String(), t.Null()])
);

export const PresetListResponse = t.Array(
  t.Object({
    slug: t.String(),
    name: t.String(),
    about: t.Nullable(t.String()),
    builtin: t.Boolean(),
    mine: t.Boolean(),
    weights: WEIGHTS,
    minimums: MINIMUMS,
    isDefault: t.Boolean(),
  })
);

export const PresetCreatedResponse = t.Object({ slug: t.String() });

export const PresetDefaultResponse = t.Object({
  ok: t.Boolean(),
  default: t.String(),
});

export const AttendanceListResponse = t.Array(
  t.Object({
    characterId: t.String(),
    name: t.String(),
    cls: t.String(),
    result: t.Nullable(ATTENDANCE_RESULT),
    markedByLeader: t.Boolean(),
  })
);

export const AttendanceSavedResponse = t.Object({ saved: t.Number() });

export const DecisionListResponse = t.Array(
  t.Object({
    id: t.String(),
    kind: t.String(),
    subjectCharacterId: t.Nullable(t.String()),
    createdAt: t.String(),
    record: t.Record(t.String(), t.Unknown()),
  })
);

export const RaidCreatedResponse = t.Object({ raidId: t.String() });

// what a raid is missing, in words; null when nothing is
export const CallResponse = t.Object({
  missing: t.Nullable(t.String()),
  // who would be asked now, and who can play but was asked a short while ago
  players: Type.Integer(),
  asked: Type.Integer(),
});

export const CalledResponse = t.Object({ asked: Type.Integer() });

export const ContinueBody = t.Object({
  startsAt: t.Number(),
  // the positions of the bosses that are dead: nobody is planned on them
  bossesDown: t.Array(Type.Integer({ minimum: 1 }), { maxItems: 50 }),
});

export const StartTimesResponse = t.Object({
  timeZone: t.String(),
  pool: t.Number(),
  size: t.Number(),
  rows: t.Array(
    t.Object({
      start: t.Number(),
      free: t.Number(),
      filled: t.Boolean(),
      taken: t.Nullable(t.String()),
    })
  ),
  quarters: t.Array(
    t.Object({
      start: t.Number(),
      free: t.Number(),
      taken: t.Nullable(t.String()),
    })
  ),
});

// What a leader sees before they continue a raid: the bosses, dead or not, and the evenings left.
export const NextNightResponse = t.Object({
  bosses: t.Array(
    t.Object({
      position: t.Number(),
      name: t.String(),
      down: t.Boolean(),
    })
  ),
  // the weekly reset: the raid's dead bosses come back then
  resetsAt: t.String(),
  times: StartTimesResponse,
});

export const RaidTimesResponse = t.Object({
  timeZone: t.String(),
  needs: NEEDS,
  rows: t.Array(
    t.Object({
      start: t.Number(),
      free: t.Number(),
      core: t.Number(),
      have: NEEDS,
      need: NEEDS,
      spare: NEEDS,
      filled: t.Boolean(),
      startsAt: t.String(),
      best: t.Boolean(),
      rank: t.Number(),
    })
  ),
  bestCount: t.Number(),
});

export const StartsAtResponse = t.Object({ startsAt: t.String() });

export const CancelPreviewResponse = t.Object({ told: t.Number() });

export const CancelResponse = t.Object({ ok: t.Boolean(), told: t.Number() });

export const RestoreResponse = t.Object({
  ok: t.Boolean(),
  status: RAID_STATUS_TO_RESTORE,
  told: t.Number(),
});

export const CancelledListResponse = t.Array(
  t.Object({
    id: t.String(),
    name: t.String(),
    startsAt: t.String(),
    restoresTo: RAID_STATUS_TO_RESTORE,
  })
);

export const PrioritiesResponse = t.Object({
  ok: t.Boolean(),
  by: t.String(),
  factors: t.Array(t.String()),
  weights: WEIGHTS,
});

export const RosterRunResponse = t.Object({
  inRaid: t.Number(),
  benched: t.Number(),
  signedUp: t.Number(),
  bosses: t.Number(),
});

export const ReservesLockResponse = t.Object({
  locked: t.Boolean(),
  override: t.Nullable(t.Union([t.Literal("locked"), t.Literal("open")])),
});

export const RemindResponse = t.Object({ queued: t.Number() });

export const EndRaidResponse = t.Object({ asked: t.Number() });

export const SettleResponse = t.Object({ settled: t.Boolean() });

export const ReadinessResponse = t.Object({
  players: t.Array(
    t.Object({
      characterId: t.String(),
      name: t.String(),
      cls: t.String(),
      role: t.String(),
      benched: t.Boolean(),
      gear: t.Nullable(t.Number()),
      flags: t.Array(t.String()),
    })
  ),
});

export const SummaryResponse = t.Object({
  rostered: t.Number(),
  picked: t.Number(),
  settings: t.Number(),
});
