import { Type } from "@sinclair/typebox";
import { t, type TSchema } from "elysia";
import { COMMUNITY_NAME_MAX } from "../../lib/community-name/community-name.constants";
import { CRESTS } from "../../lib/crests/crests.constants";
import { CLASSES } from "../../lib/classes/classes.constants";
import { UUID } from "../../lib/ids/uuid";
import { LEVELS } from "../../lib/recruiting/recruiting.constants";
import { GROUPS } from "../../lib/roles/roles.constants";
import { ROLE } from "../../lib/membership/membership-roles.constants";

export const SLUG = t.Object({
  slug: t.String({ minLength: 1, maxLength: 60 }),
});

export const ErrorBody = t.Object({ error: t.String() });

export const CrestKeySchema = t.Enum(
  Object.fromEntries(CRESTS.map((crest) => [crest.key, crest.key]))
);

export const CrestOption = t.Object({
  key: CrestKeySchema,
  name: t.String(),
});

export const MembershipRoleSchema = t.Enum(ROLE);

export const PublicStateSchema = t.Union([
  t.Literal("private"),
  t.Literal("waiting"),
  t.Literal("public"),
  t.Literal("declined"),
]);

export const RichTextMark = t.Object({
  type: t.Union([t.Literal("bold"), t.Literal("italic")]),
});

export const RichTextRun = t.Object({
  type: t.Literal("text"),
  text: t.String(),
  marks: t.Optional(t.Array(RichTextMark)),
});

export const RichTextHardBreak = t.Object({ type: t.Literal("hardBreak") });

export const RichTextParagraph = t.Object({
  type: t.Literal("paragraph"),
  content: t.Optional(t.Array(t.Union([RichTextRun, RichTextHardBreak]))),
});

const richTextListOf = <Child extends TSchema>(child: Child) =>
  t.Object({
    type: t.Union([t.Literal("bulletList"), t.Literal("orderedList")]),
    content: t.Array(
      t.Object({
        type: t.Literal("listItem"),
        content: t.Array(child),
      })
    ),
  });

/*
 * A block of a document at each nesting depth. cleanRichText keeps lists up to four levels deep, and only paragraphs
 * inside the fourth, so the schema is written out level by level: no recursion, so the static types stay exact.
 */
const RichTextBlockAtDepth4 = RichTextParagraph;
const RichTextBlockAtDepth3 = t.Union([
  RichTextParagraph,
  richTextListOf(RichTextBlockAtDepth4),
]);
const RichTextBlockAtDepth2 = t.Union([
  RichTextParagraph,
  richTextListOf(RichTextBlockAtDepth3),
]);
const RichTextBlockAtDepth1 = t.Union([
  RichTextParagraph,
  richTextListOf(RichTextBlockAtDepth2),
]);
const RichTextBlock = t.Union([
  RichTextParagraph,
  richTextListOf(RichTextBlockAtDepth1),
]);

export const RichTextDoc = t.Object({
  type: t.Literal("doc"),
  content: t.Array(RichTextBlock),
});

export const RecentRaid = t.Object({
  name: t.String(),
  startsAt: t.String(),
  players: t.Number(),
});

export const CommunityCard = t.Object({
  slug: t.String(),
  name: t.String(),
  crest: CrestKeySchema,
  about: t.Nullable(t.String()),
  discordUrl: t.Nullable(t.String()),
  listed: t.Boolean(),
  publicState: PublicStateSchema,
  gameInvite: t.Nullable(t.String()),
  members: t.Number(),
  raidsLastSixWeeks: t.Number(),
  raidsPerWeek: t.Number(),
  since: t.String(),
  recentRaids: t.Array(RecentRaid),
  you: t.Union([t.Literal(ROLE.member), t.Literal("asked"), t.Literal("none")]),
});

const ClassNameSchema = t.Enum(
  Object.fromEntries(CLASSES.map((cls) => [cls, cls]))
);

const GroupSchema = t.Enum(
  Object.fromEntries(GROUPS.map((group) => [group, group]))
);

const LevelSchema = t.Enum(
  Object.fromEntries(LEVELS.map((level) => [level, level]))
);

export const Wanted = t.Object({
  cls: ClassNameSchema,
  group: GroupSchema,
  level: LevelSchema,
});

const OpenGroup = t.Object({ group: GroupSchema, short: t.Number() });

const Contact = t.Object({ name: t.String(), cls: t.String() });

// A community's own page. Anyone may read it: nothing here may hold a raid's id, which invites to the community.
export const CommunityPage = t.Object({
  ...CommunityCard.properties,
  aboutDoc: t.Nullable(RichTextDoc),
  recruiting: t.Array(Wanted),
  contact: t.Nullable(Contact),
  upcomingRaids: t.Array(
    t.Object({
      name: t.String(),
      startsAt: t.String(),
      needed: t.Array(OpenGroup),
    })
  ),
  roster: t.Array(
    t.Object({ cls: t.String(), group: GroupSchema, players: t.Number() })
  ),
  recentRaids: t.Array(
    t.Object({
      ...RecentRaid.properties,
      bosses: t.Number(),
      bossesKilled: t.Nullable(t.Number()),
    })
  ),
});

export const MyCommunityCard = t.Object({
  ...CommunityCard.properties,
  role: MembershipRoleSchema,
  nextRaid: t.Nullable(
    t.Object({
      name: t.String(),
      startsAt: t.String(),
      confirmed: t.Boolean(),
    })
  ),
});

export const CreatedCommunity = t.Object({
  id: t.String(),
  slug: t.String(),
  name: t.String(),
});

export const CreateCommunityBody = t.Object({
  name: t.String({ minLength: 1, maxLength: COMMUNITY_NAME_MAX + 20 }),
});

export const AskToJoinBody = t.Optional(
  t.Object({
    // plain text, from a page opened before the message could be formatted
    message: t.Optional(t.Nullable(t.String({ maxLength: 600 }))),
    // any value: cleanRichText checks the document and answers 400 with the reason
    messageDoc: t.Optional(t.Unknown()),
    groups: t.Optional(
      t.Array(GroupSchema, { maxItems: GROUPS.length, uniqueItems: true })
    ),
    // 0 = Monday ... 6 = Sunday
    weekdays: t.Optional(
      t.Array(Type.Integer({ minimum: 0, maximum: 6 }), {
        maxItems: 7,
        uniqueItems: true,
      })
    ),
    characterId: t.Optional(t.Nullable(UUID)),
  })
);

export const CreatedRequest = t.Object({ id: t.String() });

export const JoinedCommunity = t.Object({
  slug: t.String(),
  joined: t.Boolean(),
});

export const JoinCodeParams = t.Object({
  code: t.String({ maxLength: 64 }),
});

export const RaidWhere = t.Object({ slug: t.String() });

// The community a raid link names (/c/<slug>/raid/<id>); the bot's links carry none.
export const RaidLinkSlug = t.Object({
  slug: t.Optional(t.String({ maxLength: 80 })),
});

// What an invitation shows of its community. Nothing at all when the link does not invite.
export const Invitation = t.Union([
  t.Object({
    valid: t.Literal(false),
    reason: t.Literal("invalid"),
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

export const CommunityRules = t.Object({
  rules: t.Nullable(RichTextDoc),
  updatedAt: t.Nullable(t.String()),
});

export const AdminCommunity = t.Object({
  slug: t.String(),
  name: t.String(),
  crest: CrestKeySchema,
  crests: t.Array(CrestOption),
  about: t.Nullable(t.String()),
  aboutDoc: t.Nullable(RichTextDoc),
  discordUrl: t.Nullable(t.String()),
  gameInvite: t.Nullable(t.String()),
  listed: t.Boolean(),
  publicState: PublicStateSchema,
});

export const UpdateCommunityBody = t.Object({
  name: t.Optional(t.String({ maxLength: 80 })),
  about: t.Optional(t.Nullable(t.String({ maxLength: 2000 }))),
  aboutDoc: t.Optional(t.Unknown()),
  discordUrl: t.Optional(t.Nullable(t.String({ maxLength: 200 }))),
  gameInvite: t.Optional(t.Nullable(t.String({ maxLength: 300 }))),
  listed: t.Optional(t.Boolean()),
  crest: t.Optional(t.String({ maxLength: 20 })),
});

export const UpdatedCommunity = t.Object({
  ok: t.Literal(true),
  slug: t.String(),
  name: t.String(),
});

export const SaveRulesBody = t.Object({
  /*
   * Accepts any value: cleanRichText checks the document and answers 400 with the reason. A stricter schema here
   * would answer 422 first.
   */
  rules: t.Unknown(),
});

export const SavedRules = t.Object({ rules: t.Nullable(RichTextDoc) });

export const OkResponse = t.Object({ ok: t.Literal(true) });

export const JoinRequestRow = t.Object({
  id: t.String(),
  userId: t.String(),
  name: t.String(),
  realName: t.Nullable(t.String()),
  message: t.Nullable(t.String()),
  messageDoc: t.Nullable(RichTextDoc),
  groups: t.Array(GroupSchema),
  weekdays: t.Array(t.Number()),
  // the one of `characters` they apply with
  characterId: t.Nullable(t.String()),
  createdAt: t.String(),
  characters: t.Array(
    t.Object({
      id: t.String(),
      firstName: t.String(),
      cls: t.String(),
      spec: t.String(),
    })
  ),
});

export const DecideJoinRequestBody = t.Object({ accept: t.Boolean() });

export const DecidedJoinRequest = t.Object({
  ok: t.Literal(true),
  status: t.Union([t.Literal("accepted"), t.Literal("declined")]),
});

export const PlatformCommunity = t.Object({
  id: t.String(),
  slug: t.String(),
  name: t.String(),
  closedAt: t.Nullable(t.Date()),
  createdAt: t.Date(),
});

export const CommunityToReview = t.Object({
  id: t.String(),
  slug: t.String(),
  name: t.String(),
  crest: CrestKeySchema,
  about: t.Nullable(t.String()),
  discordUrl: t.Nullable(t.String()),
  members: t.Number(),
  startedBy: t.String(),
  since: t.String(),
});

export const ReviewCommunityBody = t.Object({ approve: t.Boolean() });

/** What a leader sees and saves on the page where they choose which classes and roles the community looks for. */
export const Recruiting = t.Object({
  recruiting: t.Array(Wanted),
  choices: t.Array(
    t.Object({ cls: ClassNameSchema, groups: t.Array(GroupSchema) })
  ),
  // open places over the raids to come, role by role
  needed: t.Array(OpenGroup),
  contact: t.Nullable(Contact),
  // the character the leader would show, null when they play none here
  you: t.Nullable(Contact),
  youAreContact: t.Boolean(),
});

export const SaveRecruitingBody = t.Object({
  recruiting: t.Array(Wanted, { maxItems: CLASSES.length * GROUPS.length }),
  contact: t.Boolean(),
});
