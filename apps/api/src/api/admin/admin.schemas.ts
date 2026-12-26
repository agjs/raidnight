import { t } from "elysia";

import { ROLE } from "../../lib/membership/membership-roles.constants";
import { UUID } from "../../lib/ids/uuid";

// Literal unions, not the Unsafe-kind schema of the communities feature: those do not compile in responses.
const MEMBER_ROLE = t.Union([
  t.Literal(ROLE.admin),
  t.Literal(ROLE.leader),
  t.Literal(ROLE.helper),
  t.Literal(ROLE.member),
]);

/*
 * Request and response shapes of the admin and join routes. The web client is generated from these, so each
 * response must match what its service returns; a schema that rejects a real response is the schema's bug.
 */

export const ErrorBody = t.Object({ error: t.String() });

// Error statuses the admin routes answer with: the viewer is not signed in or not allowed, or a service refused.
export const ADMIN_ERRORS = {
  400: ErrorBody,
  401: ErrorBody,
  403: ErrorBody,
  404: ErrorBody,
  409: ErrorBody,
} as const;

const INVITE_EXPIRY = t.Union([
  t.Literal("never"),
  t.Literal("7d"),
  t.Literal("30d"),
]);

export const JOIN_PARAMS = t.Object({ code: t.String({ maxLength: 64 }) });

export const USER_PARAMS = t.Object({ userId: UUID });

export const INVITE_BODY = t.Optional(
  t.Object({
    expiry: t.Optional(INVITE_EXPIRY),
  })
);

export const JOIN_RESPONSE = t.Union([
  t.Object({
    valid: t.Literal(false),
    reason: t.Union([t.Literal("invalid"), t.Literal("expired"), t.Null()]),
    community: t.Null(),
  }),
  t.Object({
    valid: t.Literal(true),
    reason: t.Null(),
    community: t.Object({
      name: t.String(),
      slug: t.String(),
      crest: t.String(),
      members: t.Number(),
      about: t.Nullable(t.String()),
    }),
  }),
]);

export const INVITE_RESPONSE = t.Object({
  code: t.String(),
  url: t.String(),
  expiresAt: t.Nullable(t.String()),
});

export const REMOVED_MEMBERS_RESPONSE = t.Array(
  t.Object({
    userId: t.String(),
    name: t.String(),
    removedAt: t.String(),
  })
);

export const LEAD_MEMBERS_RESPONSE = t.Array(
  t.Object({
    userId: t.String(),
    name: t.String(),
    role: MEMBER_ROLE,
  })
);

export const OK_RESPONSE = t.Object({ ok: t.Literal(true) });

export const REMOVE_RESPONSE = t.Object({
  ok: t.Literal(true),
  droppedFrom: t.Number(),
});
