import { t } from "elysia";

import { ROLE } from "../../lib/membership/membership-roles.constants";

/** A character's main or second role, as the game plays it. */
export const RoleSchema = t.Union([
  t.Literal("tank"),
  t.Literal("healer"),
  t.Literal("melee"),
  t.Literal("ranged"),
]);

/** The group a role counts toward when a raid is filled. */
export const GroupSchema = t.Union([
  t.Literal("tank"),
  t.Literal("healer"),
  t.Literal("damage"),
]);

export const MembershipRoleSchema = t.Union([
  t.Literal(ROLE.admin),
  t.Literal(ROLE.leader),
  t.Literal(ROLE.helper),
  t.Literal(ROLE.member),
]);

/** The signed-in person, as the session resolves them. Outside a community the community fields are null. */
export const UserSchema = t.Object({
  id: t.String(),
  discordId: t.String(),
  displayName: t.String(),
  timeZone: t.String(),
  platformOwner: t.Boolean(),
  communityId: t.Nullable(t.String()),
  communitySlug: t.Nullable(t.String()),
  role: t.Nullable(MembershipRoleSchema),
  defaultPresetSlug: t.Nullable(t.String()),
});

/** A character as the profile and "my page" views show it, with its group. */
export const CharacterViewSchema = t.Object({
  id: t.String(),
  firstName: t.String(),
  surname: t.String(),
  region: t.String(),
  faction: t.String(),
  cls: t.String(),
  mainRole: RoleSchema,
  secondRole: t.Nullable(RoleSchema),
  secondSpec: t.Nullable(t.String()),
  switchOk: t.Boolean(),
  spec: t.String(),
  group: GroupSchema,
});

/** One of the caller's own characters, as the account and character routes list them. */
export const OwnCharacterSchema = t.Object({
  id: t.String(),
  userId: t.String(),
  firstName: t.String(),
  surname: t.String(),
  region: t.String(),
  faction: t.String(),
  cls: t.String(),
  mainRole: RoleSchema,
  secondRole: t.Nullable(RoleSchema),
  secondSpec: t.Nullable(t.String()),
  switchOk: t.Boolean(),
  spec: t.String(),
  verified: t.Boolean(),
});

export const RaidStatusSchema = t.Union([
  t.Literal("proposed"),
  t.Literal("confirmed"),
  t.Literal("done"),
  t.Literal("cancelled"),
]);

export const OkSchema = t.Object({ ok: t.Boolean() });
