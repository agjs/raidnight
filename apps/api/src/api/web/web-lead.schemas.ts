import { t } from "elysia";

import { UUID } from "../../lib/ids/uuid";

export const RaidParamsSchema = t.Object({ id: UUID });

const FactorValueSchema = t.Number();

export const UnansweredResponseSchema = t.Object({
  count: t.Number(),
  others: t.Number(),
  names: t.Array(t.String()),
  pool: t.Number(),
  askable: t.Number(),
  // the players the bot cannot message, by name, and how many players the community has in all
  unreachable: t.Array(t.String()),
  players: t.Number(),
});

export const NudgeResponseSchema = t.Object({ queued: t.Number() });

export const PrioritiesResponseSchema = t.Object({
  factors: t.Array(
    t.Object({
      key: t.String(),
      label: t.String(),
      about: t.String(),
    })
  ),
  weights: t.Object({
    waited: t.Optional(FactorValueSchema),
    role_need: t.Optional(FactorValueSchema),
    attendance: t.Optional(FactorValueSchema),
    gear: t.Optional(FactorValueSchema),
    logs: t.Optional(FactorValueSchema),
    prepared: t.Optional(FactorValueSchema),
    crafted: t.Optional(FactorValueSchema),
  }),
  minimums: t.Object({
    gearMin: t.Nullable(t.Number()),
    noShowsAllowed: t.Nullable(t.Number()),
    longestWaitSpots: t.Number(),
  }),
  presetSlug: t.Nullable(t.String()),
  defaultSlug: t.String(),
});

export const CandidatesResponseSchema = t.Array(
  t.Object({
    name: t.String(),
    factors: t.Object({
      waited: FactorValueSchema,
      role_need: FactorValueSchema,
      attendance: FactorValueSchema,
      gear: FactorValueSchema,
      logs: FactorValueSchema,
      prepared: FactorValueSchema,
      crafted: FactorValueSchema,
    }),
  })
);

export const LineUpSchema = t.Object({
  label: t.String(),
  tanks: t.Number(),
  healers: t.Number(),
  damage: t.Number(),
});

export const LineUpSettingsSchema = t.Object({
  lineUps: t.Array(LineUpSchema),
  askAboutChanges: t.String(),
  proposeTimes: t.String(),
});

export const SaveLineUpSettingsResponseSchema = t.Object({
  ok: t.Boolean(),
});
