import { t } from "elysia";

import { RoleSchema } from "./profile.schemas";
import { UUID } from "../../lib/ids/uuid";

const RegionSchema = t.Union([
  t.Literal("EU"),
  t.Literal("US"),
  t.Literal("KR"),
  t.Literal("TW"),
]);

const FactionSchema = t.Union([t.Literal("Horde"), t.Literal("Alliance")]);

/** A character as the caller saves it. `id` is one of their own, or "new" to add one. */
export const SaveCharacterBodySchema = t.Object({
  id: t.Optional(t.Union([UUID, t.Literal("new")])),
  firstName: t.String({ minLength: 1, maxLength: 20 }),
  surname: t.String({ minLength: 1, maxLength: 24 }),
  region: RegionSchema,
  faction: FactionSchema,
  class: t.String(),
  mainRole: RoleSchema,
  secondSpec: t.Optional(t.Nullable(t.String())),
  switchOk: t.Optional(t.Boolean()),
  spec: t.String(),
});

export const SaveCharacterResponseSchema = t.Object({
  ok: t.Boolean(),
  characterId: t.String(),
  defaultSpec: t.Nullable(t.String()),
  secondRole: t.Nullable(RoleSchema),
});

export const PlayCharacterBodySchema = t.Object({ characterId: UUID });
