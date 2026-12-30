import { t } from "elysia";

const MakerSchema = t.Object({
  altName: t.Optional(t.String()),
  characterId: t.String(),
  name: t.String(),
  surname: t.String(),
  cls: t.String(),
});

/** What the tooltip says about one thing: its picture and effect, and how it is made when a recipe is known. */
const AboutSchema = t.Object({
  icon: t.Nullable(t.String()),
  use: t.Nullable(t.String()),
  type: t.Nullable(t.String()),
  rarity: t.Nullable(t.String()),
  lines: t.Array(t.String()),
  needs: t.Array(
    t.Object({
      name: t.String(),
      count: t.Number(),
    })
  ),
  makes: t.Nullable(t.Number()),
  skill: t.Nullable(t.Number()),
});

const GuideOptionSchema = t.Intersect([
  AboutSchema,
  t.Object({
    name: t.String(),
    best: t.Boolean(),
    craft: t.Nullable(t.String()),
    from: t.Nullable(t.String()),
    makers: t.Array(MakerSchema),
  }),
]);

const GuideGroupSchema = t.Object({
  key: t.String(),
  label: t.String(),
  rows: t.Array(
    t.Object({
      note: t.Nullable(t.String()),
      options: t.Array(GuideOptionSchema),
    })
  ),
});

export const SuppliesResponseSchema = t.Object({
  players: t.Number(),
  known: t.Number(),
  supplies: t.Array(
    t.Object({
      key: t.String(),
      label: t.String(),
      hint: t.String(),
      profession: t.String(),
      makers: t.Array(
        t.Object({
          characterId: t.String(),
          name: t.String(),
          surname: t.String(),
          cls: t.String(),
          recipes: t.Array(t.String()),
        })
      ),
    })
  ),
});

export const CraftingGuideQuerySchema = t.Object({
  spec: t.Optional(t.String({ maxLength: 60 })),
});

export const CraftingGuideResponseSchema = t.Object({
  spec: t.String(),
  yours: t.Nullable(t.String()),
  second: t.Nullable(t.String()),
  specs: t.Array(t.String()),
  players: t.Number(),
  known: t.Number(),
  source: t.String(),
  fetched: t.String(),
  professions: t.Array(
    t.Object({
      name: t.String(),
      players: t.Number(),
      recipes: t.Array(
        t.Intersect([
          AboutSchema,
          t.Object({
            name: t.String(),
            makers: t.Array(MakerSchema),
          }),
        ])
      ),
    })
  ),
  groups: t.Array(GuideGroupSchema),
});

export const CraftsQuerySchema = t.Object({
  q: t.String({ maxLength: 60 }),
});

export const CraftsResponseSchema = t.Array(
  t.Object({
    recipe: t.String(),
    profession: t.String(),
    makers: t.Array(
      t.Object({
        characterId: t.String(),
        name: t.String(),
        cls: t.String(),
      })
    ),
  })
);
