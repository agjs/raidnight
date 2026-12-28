import { t } from "elysia";

import { REMOVAL_REASON_MAX } from "../raids";
import { UUID } from "../../lib/ids/uuid";

/*
 * Request and response shapes of the removal routes. The web client is generated from these, so each response
 * must match what its service returns.
 */
const ErrorBody = t.Object({ error: t.String() });

export const REMOVAL_ERRORS = {
  400: ErrorBody,
  401: ErrorBody,
  403: ErrorBody,
  404: ErrorBody,
  409: ErrorBody,
} as const;

export const REMOVAL_PARAMS = t.Object({ id: UUID, characterId: UUID });

export const REMOVE_BODY = t.Object({
  reason: t.Optional(t.String({ maxLength: REMOVAL_REASON_MAX })),
});

export const REMOVE_RESPONSE = t.Object({
  ok: t.Literal(true),
  offered: t.Number(),
});

export const ADD_BACK_RESPONSE = t.Object({
  ok: t.Literal(true),
  restored: t.Number(),
});
