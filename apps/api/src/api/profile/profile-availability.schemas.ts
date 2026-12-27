import { t } from "elysia";

import { UUID } from "../../lib/ids/uuid";

// Times are minutes of the player's day, on the quarter hour: 1350 is 22:30.
const QuarterStartSchema = t.Number({
  multipleOf: 15,
  minimum: 0,
  maximum: 1425,
});

const WeekdayIndexSchema = t.Number({ multipleOf: 1, minimum: 0, maximum: 6 });

const WeekdayNameSchema = t.Union([
  t.Literal("Mon"),
  t.Literal("Tue"),
  t.Literal("Wed"),
  t.Literal("Thu"),
  t.Literal("Fri"),
  t.Literal("Sat"),
  t.Literal("Sun"),
]);

export const UsualSlotSchema = t.Object({
  weekday: WeekdayIndexSchema,
  minute: QuarterStartSchema,
});

export const UsualTimesResponseSchema = t.Object({
  timeZone: t.String(),
  slots: t.Array(UsualSlotSchema),
});

export const SaveUsualTimesBodySchema = t.Object({
  slots: t.Array(UsualSlotSchema),
});

export const SaveUsualTimesResponseSchema = t.Object({
  ok: t.Boolean(),
  minutes: t.Number(),
});

export const AddOverrideBodySchema = t.Object({
  date: t.String({ pattern: "^\\d{4}-\\d{2}-\\d{2}$" }),
  from: QuarterStartSchema,
  until: t.Number({ multipleOf: 15, minimum: 15, maximum: 1440 }),
  available: t.Boolean(),
});

export const AddOverrideResponseSchema = t.Object({ id: t.String() });

export const OverrideSchema = t.Object({
  id: t.String(),
  available: t.Boolean(),
  date: t.String(),
  from: t.Number(),
  until: t.Number(),
  weekday: t.Optional(WeekdayNameSchema),
  startsAt: t.String(),
  endsAt: t.String(),
});

export const OverridesResponseSchema = t.Array(OverrideSchema);

export const OverrideParamsSchema = t.Object({ id: UUID });
