import { t } from "elysia";
import { Type } from "@sinclair/typebox";

import { UUID } from "../../lib/ids/uuid";

/*
 * Request and response shapes of a raid's two teams. The web client is generated from these, so each response must
 * match what its service returns.
 */
const ErrorBody = t.Object({ error: t.String() });

export const TEAM_ERRORS = {
  400: ErrorBody,
  401: ErrorBody,
  403: ErrorBody,
  404: ErrorBody,
  409: ErrorBody,
} as const;

const LETTER = t.Union([t.Literal("A"), t.Literal("B")]);

const ROLE_NAME = t.Union([
  t.Literal("tank"),
  t.Literal("healer"),
  t.Literal("melee"),
  t.Literal("ranged"),
]);

const PLAYER = t.Object({
  characterId: t.String(),
  name: t.String(),
  cls: t.String(),
  role: ROLE_NAME,
  tentative: t.Boolean(),
  you: t.Boolean(),
});

export const TEAM_PARAMS = t.Object({ id: UUID });

export const TeamsResponse = t.Object({
  teams: t.Array(
    t.Object({
      letter: LETTER,
      raidId: t.String(),
      startsAt: t.String(),
      leader: t.String(),
      size: Type.Integer(),
      players: t.Array(PLAYER),
      // the places still open, by role
      open: t.Object({
        tank: Type.Integer(),
        healer: Type.Integer(),
        damage: Type.Integer(),
      }),
    })
  ),
  // signed up, and left out of both teams: they wait on standby
  aside: t.Array(PLAYER),
  // the viewer leads here and both teams are on
  canArrange: t.Boolean(),
});

export const SplitBody = t.Object({
  mode: t.Union([t.Literal("fill"), t.Literal("even"), t.Literal("hand")]),
  // when Team B raids; left out: at the same time
  startsAt: t.Optional(t.Nullable(t.Number())),
  leaderCharacterId: t.Optional(t.Nullable(UUID)),
  ask: t.Optional(t.Boolean()),
});

export const MoveBody = t.Object({
  characterId: UUID,
  to: t.Union([LETTER, t.Literal("aside")]),
  group: t.Optional(
    t.Union([t.Literal("tank"), t.Literal("healer"), t.Literal("damage")])
  ),
  swapWith: t.Optional(UUID),
});

export const STANDBY_PARAMS = t.Object({ id: UUID, characterId: UUID });

export const StandbyBody = t.Object({ standby: t.Boolean() });

export const StandbyResponse = t.Object({ ok: t.Literal(true) });

export const TeamRaidResponse = t.Object({ raidId: t.String() });

// the role the player has now: their class may not play the one the leader asked for
export const MovedResponse = t.Object({ role: ROLE_NAME });
