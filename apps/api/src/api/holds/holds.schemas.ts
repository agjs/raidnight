import { t } from "elysia";
import { Type } from "@sinclair/typebox";

import { UUID } from "../../lib/ids/uuid";

// Error bodies the hold routes answer with: the viewer is not allowed, or a service refused the request.
export const ErrorBody = t.Object({ error: t.String() });

export const HOLD_ERRORS = {
  400: ErrorBody,
  401: ErrorBody,
  403: ErrorBody,
  404: ErrorBody,
  409: ErrorBody,
} as const;

export const SetHoldBody = t.Object({
  itemId: Type.Integer(),
  characterId: UUID,
  reason: t.Optional(t.Nullable(t.String({ maxLength: 500 }))),
});

export const HoldListResponse = t.Array(
  t.Object({
    itemId: t.Number(),
    itemName: t.String(),
    characterId: t.String(),
    heldFor: t.String(),
    reason: t.Nullable(t.String()),
    setBy: t.String(),
    setAt: t.String(),
  })
);

export const SetHoldResponse = t.Object({
  held: t.Literal(true),
  freed: t.Number(),
});

export const RemoveHoldResponse = t.Object({ removed: t.Literal(true) });
