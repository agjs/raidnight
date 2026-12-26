import { t } from "elysia";

import { UUID } from "../../lib/ids/uuid";

export const RaidParamsSchema = t.Object({ id: UUID });

export const RaidRequestsResponseSchema = t.Array(
  t.Object({
    id: t.String(),
    fromName: t.String(),
    mine: t.Boolean(),
    onBench: t.Boolean(),
    bossPosition: t.Number(),
    replacesName: t.Nullable(t.String()),
    status: t.Union([
      t.Literal("open"),
      t.Literal("approved"),
      t.Literal("declined"),
    ]),
  })
);

export const RaidReservesResponseSchema = t.Object({
  picks: t.Array(t.Number()),
  limit: t.Number(),
  started: t.Boolean(),
  leaderLock: t.Nullable(t.Boolean()),
  locked: t.Boolean(),
  playersWithPicks: t.Number(),
});
