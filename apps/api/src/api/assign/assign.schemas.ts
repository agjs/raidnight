import { t } from "elysia";
import { Type } from "@sinclair/typebox";

import { UUID } from "../../lib/ids/uuid";

/*
 * Request and response shapes of a leader's sign-up of a player. The web client is generated from these, so each
 * response must match what its service returns.
 */
const ErrorBody = t.Object({ error: t.String() });

export const ASSIGN_ERRORS = {
  400: ErrorBody,
  401: ErrorBody,
  403: ErrorBody,
  404: ErrorBody,
  409: ErrorBody,
} as const;

const ROLE_SCHEMA = t.Union([
  t.Literal("tank"),
  t.Literal("healer"),
  t.Literal("melee"),
  t.Literal("ranged"),
]);

const GROUP_SCHEMA = t.Union([
  t.Literal("tank"),
  t.Literal("healer"),
  t.Literal("damage"),
]);

export const ASSIGN_RAID_PARAMS = t.Object({ id: UUID });

export const ASSIGN_PARAMS = t.Object({ id: UUID, characterId: UUID });

export const ASSIGNABLE_QUERY = t.Object({
  // the row of the line-up the open place is in; without it everyone is listed in their main role
  group: t.Optional(GROUP_SCHEMA),
});

export const ASSIGNABLE_RESPONSE = t.Object({
  players: t.Array(
    t.Object({
      characterId: t.String(),
      name: t.String(),
      cls: t.String(),
      role: ROLE_SCHEMA,
      listed: t.Boolean(),
    })
  ),
});

export const ASSIGN_BODY = t.Object({
  bossPosition: Type.Integer({ minimum: 1 }),
  group: t.Optional(GROUP_SCHEMA),
  party: t.Optional(Type.Integer({ minimum: 1, maximum: 10 })),
  tentative: t.Optional(t.Boolean()),
});

export const TENTATIVE_BODY = t.Object({ tentative: t.Boolean() });

export const TENTATIVE_RESPONSE = t.Object({ ok: t.Literal(true) });

export const ASSIGN_RESPONSE = t.Object({
  ok: t.Literal(true),
  role: ROLE_SCHEMA,
  summary: t.String(),
});
