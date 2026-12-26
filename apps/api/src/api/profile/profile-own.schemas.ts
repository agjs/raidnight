import { t } from "elysia";

import { PlayerProfileSchema } from "./profile-player.schemas";

export const OwnProfileResponseSchema = t.Object({
  profile: t.Nullable(PlayerProfileSchema),
  choices: t.Array(
    t.Object({
      name: t.String(),
      kind: t.String(),
      makes: t.String(),
    })
  ),
  limit: t.Number(),
  covers: t.Array(
    t.Object({
      key: t.String(),
      name: t.String(),
    })
  ),
  fromGame: t.Boolean(),
});

/** The words and professions a player may save from "my page". */
export const SaveProfileBodySchema = t.Object({
  realName: t.Optional(t.Nullable(t.String({ maxLength: 80 }))),
  about: t.Optional(t.Nullable(t.String({ maxLength: 600 }))),
  cover: t.Optional(t.String({ maxLength: 40 })),
  professions: t.Optional(t.Array(t.String(), { maxItems: 4 })),
});
