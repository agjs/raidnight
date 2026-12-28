import { t } from "elysia";
import { UUID } from "../../lib/ids/uuid";
import { ROLE } from "../../lib/membership/membership-roles.constants";

export const ErrorBody = t.Object({ error: t.String() });

export const OkResponse = t.Object({ ok: t.Literal(true) });

export const SessionResponse = t.Object({
  user: t.Nullable(
    t.Object({
      id: t.String(),
      discordId: t.String(),
      displayName: t.String(),
      timeZone: t.String(),
      platformOwner: t.Boolean(),
      communityId: t.Nullable(t.String()),
      communitySlug: t.Nullable(t.String()),
      role: t.Nullable(t.Enum(ROLE)),
      defaultPresetSlug: t.Nullable(t.String()),
    })
  ),
});

export const MethodsResponse = t.Object({
  discord: t.Boolean(),
  // signing in also adds the player to the product's own Discord server, so the sign-in screens can say so
  homeServer: t.Boolean(),
});

export const LoginQuery = t.Object({
  tz: t.Optional(t.String()),
  invite: t.Optional(t.String({ maxLength: 64 })),
  // the raid the person was opening; anything that is not a raid id is dropped, never refused
  raid: t.Optional(t.String({ maxLength: 64 })),
  // the page to come back to, for a member sent to Discord again; anything that is not a path of the site is dropped
  back: t.Optional(t.String({ maxLength: 200 })),
});

// Discord comes back with a code, or with an error and no code when the player said no on its consent page.
export const CallbackQuery = t.Object({
  code: t.Optional(t.String()),
  error: t.Optional(t.String()),
  state: t.String(),
});

export const DevSignInBody = t.Object({ userId: UUID });

export const DevSignInResponse = t.Object({
  user: t.Object({
    id: t.String(),
    displayName: t.String(),
  }),
});
