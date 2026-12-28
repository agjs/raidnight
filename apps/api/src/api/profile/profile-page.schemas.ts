import { t } from "elysia";

import {
  CharacterViewSchema,
  RaidStatusSchema,
  UserSchema,
} from "./profile.schemas";

const StandingSchema = t.Union([
  t.Literal("in"),
  t.Literal("out"),
  t.Literal("free"),
  t.Literal("busy"),
]);

/** Facts the leaders weigh for a character, as "my page" shows them. */
export const FactsSchema = t.Object({
  attended: t.Number(),
  of: t.Number(),
  benched: t.Number(),
  noShows: t.Number(),
  lateCancels: t.Number(),
  logs: t.Number(),
  gear: t.Nullable(t.Number()),
  core: t.Boolean(),
  isNew: t.Boolean(),
});

/** One decision the leaders made about the caller, with the explanation. */
export const DecisionSchema = t.Object({
  title: t.String(),
  paragraphs: t.Array(t.String()),
  numbers: t.Array(
    t.Object({
      label: t.String(),
      value: t.String(),
    })
  ),
  id: t.String(),
  raidId: t.Nullable(t.String()),
  raidName: t.String(),
  kind: t.String(),
  createdAt: t.String(),
});

const NextRaidSchema = t.Object({
  raidId: t.String(),
  name: t.String(),
  startsAt: t.String(),
  lengthHours: t.Number(),
  status: RaidStatusSchema,
  standing: StandingSchema,
  reserves: t.Number(),
  reserveLimit: t.Number(),
});

const PastRaidSchema = t.Object({
  raidId: t.String(),
  name: t.String(),
  startsAt: t.String(),
  raidKey: t.String(),
  result: t.String(),
  sitOuts: t.Number(),
  bosses: t.Number(),
});

export const MyPageResponseSchema = t.Object({
  user: UserSchema,
  character: t.Nullable(CharacterViewSchema),
  next: t.Array(NextRaidSchema),
  facts: t.Optional(t.Nullable(FactsSchema)),
  past: t.Array(PastRaidSchema),
  decisions: t.Array(DecisionSchema),
  usualMinutes: t.Number(),
});

export const LeaveCommunityResponseSchema = t.Object({
  ok: t.Literal(true),
  droppedFrom: t.Number(),
});
