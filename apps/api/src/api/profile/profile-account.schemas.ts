import { t } from "elysia";

import {
  MembershipRoleSchema,
  OwnCharacterSchema,
  UserSchema,
} from "./profile.schemas";
import { REACH, RECONNECT } from "../../lib/reach/reach.constants";

export const MeAccountResponseSchema = t.Object({
  user: UserSchema,
  usualTimesSet: t.Boolean(),
  character: t.Nullable(OwnCharacterSchema),
  characters: t.Array(OwnCharacterSchema),
  communities: t.Array(
    t.Object({
      crest: t.String(),
      id: t.String(),
      slug: t.String(),
      name: t.String(),
      role: MembershipRoleSchema,
    })
  ),
});

export const CraftSharingSchema = t.Object({ enabled: t.Boolean() });

export const MessagesOffResponseSchema = t.Object({ off: t.Boolean() });

export const SetMessagesOffBodySchema = t.Object({ off: t.Boolean() });

export const SetTimeZoneBodySchema = t.Object({
  timeZone: t.Optional(t.String()),
});

export const MyReachResponseSchema = t.Object({
  state: t.Enum(REACH),
  homeServer: t.Boolean(),
  reconnect: t.Enum(RECONNECT),
});
