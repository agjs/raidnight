import { t } from "elysia";
import { Type } from "@sinclair/typebox";

import { UUID } from "../../lib/ids/uuid";

/*
 * Request and response shapes of the sales routes. The web client is generated from these, so each response
 * must match what its service returns; a schema that rejects a real response is the schema's bug.
 */

export const ErrorBody = t.Object({ error: t.String() });

// Error statuses the sales routes answer with: the viewer is not signed in or not allowed, or a service refused.
export const SALES_ERRORS = {
  400: ErrorBody,
  401: ErrorBody,
  403: ErrorBody,
  404: ErrorBody,
  409: ErrorBody,
} as const;

const SALE_STATUS = t.Union([
  t.Literal("voting"),
  t.Literal("for_sale"),
  t.Literal("rejected"),
  t.Literal("sold"),
]);

export const RAID_PARAMS = t.Object({ id: UUID });

export const SALE_PARAMS = t.Object({ saleId: UUID });

export const RAID_SALE_PARAMS = t.Object({ id: UUID, saleId: UUID });

export const VOTE_BODY = t.Object({ yes: t.Boolean() });

export const PROPOSE_BODY = t.Object({
  itemId: Type.Integer(),
  price: Type.Integer(),
  note: t.Optional(t.Nullable(t.String({ maxLength: 500 }))),
});

export const SALE_LIST_RESPONSE = t.Array(
  t.Object({
    id: t.String(),
    itemId: t.Number(),
    itemName: t.String(),
    price: t.Number(),
    note: t.Nullable(t.String()),
    status: SALE_STATUS,
    proposedBy: t.String(),
    yes: t.Number(),
    no: t.Number(),
    voters: t.Number(),
    needed: t.Number(),
    myVote: t.Nullable(t.Boolean()),
    canVote: t.Boolean(),
    buyer: t.Nullable(
      t.Object({
        characterId: t.String(),
        name: t.String(),
      })
    ),
  })
);

export const VOTE_RESPONSE = t.Object({ status: SALE_STATUS });

export const PROPOSE_RESPONSE = t.Object({ saleId: t.String() });

export const OK_RESPONSE = t.Object({ ok: t.Literal(true) });
