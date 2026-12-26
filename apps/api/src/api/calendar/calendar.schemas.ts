import { t } from "elysia";

export const ErrorBody = t.Object({ error: t.String() });

export const CalendarEntry = t.Object({
  raidId: t.String(),
  key: t.String(),
  name: t.String(),
  size: t.Number(),
  bossCount: t.Number(),
  startsAt: t.String(),
  lengthHours: t.Number(),
  lengthKnown: t.Boolean(),
  status: t.Union([
    t.Literal("proposed"),
    t.Literal("confirmed"),
    t.Literal("done"),
    t.Literal("cancelled"),
  ]),
  leader: t.String(),
  signed: t.Number(),
  playing: t.Nullable(t.Number()),
  benched: t.Number(),
  fillSummary: t.String(),
  freeCount: t.Number(),
  pool: t.Number(),
  options: t.Number(),
  reason: t.String(),
  heldCount: t.Number(),
  held: t.Array(
    t.Object({
      item: t.String(),
      heldFor: t.String(),
    })
  ),
  standing: t.Nullable(
    t.Union([
      t.Literal("in"),
      t.Literal("out"),
      t.Literal("free"),
      t.Literal("busy"),
    ])
  ),
});

export const CalendarResponse = t.Array(CalendarEntry);
