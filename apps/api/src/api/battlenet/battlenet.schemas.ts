import { t } from "elysia";

/*
 * Request and response shapes of the Battle.net routes. The sign-in routes answer with redirects, so only their
 * error statuses have a body here.
 */

export const ErrorBody = t.Object({ error: t.String() });

export const BATTLENET_ERRORS = {
  400: ErrorBody,
  401: ErrorBody,
  409: ErrorBody,
  502: ErrorBody,
  503: ErrorBody,
} as const;

export const BACK_QUERY = t.Object({
  back: t.Optional(t.String({ maxLength: 200 })),
});

export const CALLBACK_QUERY = t.Object({
  code: t.Optional(t.String()),
  state: t.String(),
  error: t.Optional(t.String()),
});

export const AVAILABLE_RESPONSE = t.Object({ available: t.Boolean() });

export const ACCOUNT_CHARACTERS_RESPONSE = t.Array(
  t.Object({
    firstName: t.String(),
    surname: t.Nullable(t.String()),
    cls: t.Nullable(t.String()),
    faction: t.Nullable(t.String()),
    level: t.Nullable(t.Number()),
    region: t.String(),
  })
);
