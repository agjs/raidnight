import { t } from "elysia";

/** One profession a character has, as the player's page and the community list show it. */
export const ProfessionViewSchema = t.Object({
  name: t.String(),
  makes: t.String(),
  skill: t.Nullable(t.Number()),
  maxSkill: t.Nullable(t.Number()),
  source: t.Union([t.Literal("player"), t.Literal("blizzard")]),
});

/** One line of an item's tooltip, as the game lays it out. */
export const TipLineSchema = t.Union([
  t.Object({
    kind: t.Union([
      t.Literal("gold"),
      t.Literal("plain"),
      t.Literal("green"),
      t.Literal("dim"),
    ]),
    text: t.String(),
  }),
  t.Object({
    kind: t.Literal("split"),
    left: t.String(),
    right: t.String(),
  }),
]);

export const SupplyViewSchema = t.Object({
  key: t.String(),
  profession: t.String(),
  label: t.String(),
  hint: t.String(),
  recipes: t.Array(t.String()),
});

export const GameViewSchema = t.Object({
  avatarUrl: t.Nullable(t.String()),
  talents: t.Array(
    t.Object({
      active: t.Boolean(),
      trees: t.Array(
        t.Object({
          name: t.String(),
          points: t.Number(),
        })
      ),
    })
  ),
  gear: t.Array(
    t.Object({
      slot: t.String(),
      name: t.String(),
      quality: t.Nullable(t.String()),
      enchant: t.Nullable(t.String()),
      icon: t.Nullable(t.String()),
      tip: t.Array(TipLineSchema),
    })
  ),
  supplies: t.Array(SupplyViewSchema),
  recipes: t.Number(),
  score: t.Nullable(t.Number()),
  itemLevel: t.Nullable(t.Number()),
  readAt: t.Nullable(t.String()),
});

/** A community member as the other members see them. */
export const PlayerProfileSchema = t.Object({
  characterId: t.String(),
  userId: t.String(),
  name: t.String(),
  surname: t.String(),
  cls: t.String(),
  spec: t.String(),
  mainRole: t.String(),
  region: t.String(),
  faction: t.String(),
  secondSpec: t.Nullable(t.String()),
  realName: t.Nullable(t.String()),
  about: t.Nullable(t.String()),
  cover: t.String(),
  professions: t.Array(ProfessionViewSchema),
  armoryUrl: t.String(),
  verified: t.Boolean(),
  game: t.Nullable(GameViewSchema),
  memberSince: t.Nullable(t.String()),
  attended: t.Nullable(
    t.Object({
      attended: t.Number(),
      of: t.Number(),
    })
  ),
});

export const PlayersResponseSchema = t.Array(PlayerProfileSchema);
