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
  perItem: t.Number(),
  started: t.Boolean(),
  leaderLock: t.Nullable(t.Boolean()),
  locked: t.Boolean(),
  playersWithPicks: t.Number(),
});

const BoardPerson = t.Object({
  characterId: t.String(),
  name: t.String(),
  cls: t.String(),
});

export const ReserveBoardResponseSchema = t.Object({
  limit: t.Number(),
  locked: t.Boolean(),
  players: t.Array(
    t.Object({
      characterId: t.String(),
      name: t.String(),
      cls: t.String(),
      standby: t.Boolean(),
      itemIds: t.Array(t.Number()),
    })
  ),
  items: t.Array(
    t.Object({
      id: t.Number(),
      name: t.String(),
      quality: t.String(),
      bossPosition: t.Number(),
      bossName: t.String(),
      reservedBy: t.Array(BoardPerson),
      heldFor: t.Nullable(BoardPerson),
      sale: t.Nullable(
        t.Object({
          status: t.Union([
            t.Literal("voting"),
            t.Literal("for_sale"),
            t.Literal("rejected"),
            t.Literal("sold"),
          ]),
          price: t.Number(),
          buyer: t.Nullable(t.String()),
        })
      ),
    })
  ),
});

export const PastRaidsQuerySchema = t.Object({
  limit: t.Optional(t.Numeric({ minimum: 1, maximum: 100 })),
});

export const PastRaidsResponseSchema = t.Object({
  total: t.Number(),
  raids: t.Array(
    t.Object({
      raidId: t.String(),
      key: t.String(),
      name: t.String(),
      startsAt: t.String(),
      lineUp: t.Number(),
      played: t.Nullable(t.Number()),
      mine: t.Nullable(t.String()),
      recorded: t.Boolean(),
    })
  ),
});
