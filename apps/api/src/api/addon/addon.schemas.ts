import { t } from "elysia";

// Error bodies the addon routes answer with: the viewer is not allowed, or a service refused the request.
export const ErrorBody = t.Object({ error: t.String() });

export const ADDON_ERRORS = {
  400: ErrorBody,
  401: ErrorBody,
  403: ErrorBody,
  404: ErrorBody,
  409: ErrorBody,
} as const;

const ATTENDANCE_RESULT = t.Union([
  t.Literal("attended"),
  t.Literal("late"),
  t.Literal("cancelled_in_time"),
  t.Literal("no_show"),
]);

export const AddonReportBody = t.Object({
  text: t.String({ minLength: 1, maxLength: 400_000 }),
  save: t.Boolean(),
});

export const AddonPlanResponse = t.Object({
  text: t.String(),
  players: t.Number(),
  bosses: t.Number(),
  reserves: t.Number(),
});

export const AddonReportResponse = t.Object({
  saved: t.Boolean(),
  summary: t.Object({
    attended: t.Number(),
    late: t.Number(),
    noShow: t.Number(),
    kills: t.Number(),
    wipes: t.Number(),
    items: t.Number(),
    bossesUnknown: t.Array(t.String()),
  }),
  attendance: t.Array(
    t.Object({
      name: t.String(),
      result: ATTENDANCE_RESULT,
      was: t.Nullable(ATTENDANCE_RESULT),
      changes: t.Boolean(),
    })
  ),
  loot: t.Array(
    t.Object({
      itemName: t.String(),
      playerName: t.String(),
      how: t.String(),
      onRoster: t.Boolean(),
    })
  ),
  strangers: t.Array(t.String()),
});

export const RaidAwardsResponse = t.Array(
  t.Object({
    itemId: t.Number(),
    itemName: t.String(),
    characterId: t.Nullable(t.String()),
    playerName: t.String(),
    how: t.String(),
    rolls: t.Array(t.Object({ name: t.String(), roll: t.Number() })),
    boss: t.Nullable(t.String()),
    awardedAt: t.String(),
  })
);

const RecordNumbers = t.Object({
  fights: t.Number(),
  metered: t.Number(),
  deathFights: t.Number(),
  rows: t.Array(
    t.Object({
      player: t.Number(),
      damage: t.Number(),
      dps: t.Number(),
      healing: t.Number(),
      hps: t.Number(),
      taken: t.Number(),
      deaths: t.Number(),
    })
  ),
});

export const RaidRecordResponse = t.Object({
  hasReport: t.Boolean(),
  night: t.Object({
    killed: t.Number(),
    bosses: t.Number(),
    tries: t.Number(),
    seconds: t.Nullable(t.Number()),
    items: t.Number(),
  }),
  players: t.Array(
    t.Object({
      name: t.String(),
      cls: t.Nullable(t.String()),
      characterId: t.Nullable(t.String()),
    })
  ),
  whole: RecordNumbers,
  bosses: t.Array(
    t.Object({
      key: t.String(),
      name: t.String(),
      killed: t.Boolean(),
      tries: t.Number(),
      killSeconds: t.Nullable(t.Number()),
      deaths: t.Number(),
      numbers: RecordNumbers,
    })
  ),
  loot: t.Array(
    t.Object({
      itemId: t.Number(),
      itemName: t.String(),
      playerName: t.String(),
      characterId: t.Nullable(t.String()),
      cls: t.Nullable(t.String()),
      how: t.String(),
      roll: t.Nullable(t.Number()),
      rolls: t.Array(t.Object({ name: t.String(), roll: t.Number() })),
      bossKey: t.Nullable(t.String()),
      bossName: t.Nullable(t.String()),
      gear: t.Boolean(),
    })
  ),
});
