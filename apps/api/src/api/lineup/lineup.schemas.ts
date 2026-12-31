import { t } from "elysia";
import { Type } from "@sinclair/typebox";

import { UUID } from "../../lib/ids/uuid";

/*
 * Request and response shapes of the line-up routes. The web client is generated from these, so each response
 * must match what its service returns; a schema that rejects a real response is the schema's bug.
 */

export const ErrorBody = t.Object({ error: t.String() });

// Error statuses the line-up routes answer with: the viewer is not allowed, or a service refused the change.
export const LINEUP_ERRORS = {
  400: ErrorBody,
  401: ErrorBody,
  403: ErrorBody,
  404: ErrorBody,
  409: ErrorBody,
} as const;

export const ROLE_SCHEMA = t.Union([
  t.Literal("tank"),
  t.Literal("healer"),
  t.Literal("melee"),
  t.Literal("ranged"),
]);

export const SLOT_SCHEMA = t.Union([ROLE_SCHEMA, t.Literal("out")]);

export const ACTION_KIND_SCHEMA = t.Union([
  t.Literal("move"),
  t.Literal("bring"),
  t.Literal("sit"),
  t.Literal("group"),
  t.Literal("swap"),
  t.Literal("clear"),
  t.Literal("place"),
]);

export const GROUP_SCHEMA = t.Union([
  t.Literal("tank"),
  t.Literal("healer"),
  t.Literal("damage"),
]);

// The body a leader or helper sends; which kinds a viewer may use is decided by the service, not here.
export const LINEUP_ACTION = t.Object({
  kind: ACTION_KIND_SCHEMA,
  role: t.Optional(ROLE_SCHEMA),
  // for "place": the row of the line-up the player was dropped on; the server picks the role in it
  group: t.Optional(GROUP_SCHEMA),
  party: t.Optional(Type.Integer({ minimum: 1, maximum: 10 })),
  with: t.Optional(UUID),
  swapWith: t.Optional(UUID),
});

export const LINEUP_PIN = t.Object({
  role: SLOT_SCHEMA,
  party: t.Nullable(Type.Integer({ minimum: 1 })),
});

export const OPTIONS_BODY = t.Object({
  bossPosition: Type.Integer({ minimum: 1 }),
  characterId: UUID,
  withCharacterId: t.Optional(UUID),
  later: t.Optional(t.Boolean()),
});

export const CHANGE_BODY = t.Object({
  bossPosition: Type.Integer({ minimum: 1 }),
  characterId: UUID,
  action: LINEUP_ACTION,
  later: t.Optional(t.Boolean()),
});

export const UNDO_BODY = t.Object({
  entries: t.Array(
    t.Object({
      bossPosition: Type.Integer({ minimum: 1 }),
      characterId: UUID,
      pin: t.Nullable(LINEUP_PIN),
    }),
    { minItems: 1, maxItems: 500 }
  ),
});

export const RAID_PARAMS = t.Object({ id: UUID });

const OPTION_ACTION_SCHEMA = t.Union([
  t.Object({ kind: t.Literal("move"), role: ROLE_SCHEMA }),
  t.Object({ kind: t.Literal("bring"), role: ROLE_SCHEMA }),
  t.Object({ kind: t.Literal("sit") }),
  t.Object({
    kind: t.Literal("group"),
    party: t.Number(),
    swapWith: t.Optional(t.String()),
  }),
  t.Object({ kind: t.Literal("swap"), with: t.String() }),
  t.Object({ kind: t.Literal("clear") }),
]);

const OPTION_SCHEMA = t.Object({
  action: OPTION_ACTION_SCHEMA,
  title: t.String(),
  hint: t.String(),
  // one quiet line under the hint, or null: the role is not one the player listed
  note: t.Nullable(t.String()),
  breaks: t.Array(t.String()),
  skipped: t.Array(t.String()),
  // the two lines the menu shows: what the move leaves short, and where it is not made
  breaksLine: t.Nullable(t.String()),
  skippedLine: t.Nullable(t.String()),
});

export const OPTIONS_RESPONSE = t.Object({
  options: t.Array(OPTION_SCHEMA),
});

export const CHANGE_RESPONSE = t.Object({
  // the change in one line, as the toast says it
  summary: t.String(),
  changed: t.Array(
    t.Object({
      characterId: t.String(),
      name: t.String(),
    })
  ),
  breaks: t.Array(t.String()),
  skipped: t.Array(t.String()),
  undo: t.Array(
    t.Object({
      bossPosition: t.Number(),
      characterId: t.String(),
      pin: t.Nullable(LINEUP_PIN),
    })
  ),
});

export const UNDO_RESPONSE = t.Object({
  ok: t.Literal(true),
  restored: t.Number(),
});
