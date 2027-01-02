import { t } from "elysia";
import { Type } from "@sinclair/typebox";

const NullableString = t.Union([t.String(), t.Null()]);
const NullableInteger = t.Union([Type.Integer(), t.Null()]);
const NullableBoolean = t.Union([t.Boolean(), t.Null()]);

const SlotLiteral = t.Union([
  t.Literal("tank"),
  t.Literal("healer"),
  t.Literal("melee"),
  t.Literal("ranged"),
  t.Literal("out"),
]);

const RoleLiteral = t.Union([
  t.Literal("tank"),
  t.Literal("healer"),
  t.Literal("melee"),
  t.Literal("ranged"),
]);

const StandingLiteral = t.Union([
  t.Literal("in"),
  t.Literal("out"),
  t.Literal("free"),
  t.Literal("busy"),
]);

// Request bodies

export const StandingBodySchema = t.Object({
  answer: t.Union([t.Literal("in"), t.Literal("out")]),
  // a yes that is not sure yet
  tentative: t.Optional(t.Boolean()),
});

export const BossRequestBodySchema = t.Object({
  bossPosition: Type.Integer({ minimum: 1 }),
});

export const BossDecisionBodySchema = t.Object({
  approve: t.Boolean(),
});

export const ReserveBodySchema = t.Object({
  itemId: Type.Integer(),
});

// Responses

const ShortageView = t.Object({
  level: t.Union([t.Literal("playable"), t.Literal("critical")]),
  summary: t.String(),
});

const FillView = t.Object({
  signed: Type.Integer(),
  playing: NullableInteger,
  benched: Type.Integer(),
  summary: t.String(),
});

const HoldView = t.Object({
  characterId: t.String(),
  heldFor: t.String(),
  reason: NullableString,
  setBy: t.String(),
});

const SeatView = t.Object({
  id: t.String(),
  name: t.String(),
  cls: t.String(),
  protected: t.Boolean(),
  pinned: t.Boolean(),
});

/*
 * The raid's side of the in-game groups of one boss: the raid-wide effects that are covered and by whom, the ones
 * that depend on something the planner cannot see, the ones nobody can run and why, what each provider is asked to run, and the talents that were assumed. Players are
 * character ids.
 */
// What a buff does, in words and in numbers: shown when its name is pointed at.
const Says = { gives: t.String(), numbers: t.String() };

const RaidBuffsView = t.Object({
  covered: t.Array(
    t.Object({
      id: t.String(),
      name: t.String(),
      provider: t.String(),
      gains: Type.Integer(),
      assumed: t.Boolean(),
    })
  ),
  // possible if the provider has what the effect needs; never counted as covered
  options: t.Array(
    t.Object({
      id: t.String(),
      name: t.String(),
      ...Says,
      provider: t.String(),
      gains: Type.Integer(),
      needs: t.String(),
    })
  ),
  // running, but the same as a covered effect: counted once
  duplicates: t.Array(
    t.Object({
      id: t.String(),
      name: t.String(),
      ...Says,
      provider: t.String(),
      sameAs: t.String(),
    })
  ),
  missing: t.Array(
    t.Object({
      id: t.String(),
      name: t.String(),
      ...Says,
      reason: t.String(),
    })
  ),
  assignments: t.Array(
    t.Object({
      player: t.String(),
      effects: t.Array(
        t.Object({
          id: t.String(),
          name: t.String(),
          ...Says,
          reach: t.String(),
          needs: NullableString,
          assumed: t.Boolean(),
        })
      ),
    })
  ),
  assumptions: t.Array(t.Object({ player: t.String(), talent: t.String() })),
});

const GroupMemberView = t.Object({
  id: t.String(),
  name: t.String(),
  cls: t.String(),
  role: RoleLiteral,
});

const ChangeView = t.Object({
  id: t.String(),
  name: t.String(),
  kind: t.Union([t.Literal("in"), t.Literal("out"), t.Literal("switch")]),
  from: t.Optional(t.String()),
  to: t.Optional(t.String()),
});

const NightLink = t.Nullable(
  t.Object({ id: t.String(), startsAt: t.String() })
);

const BossView = t.Object({
  position: Type.Integer(),
  name: t.String(),
  guide: NullableString,
  // killed on an earlier night of this raid: nobody is planned on it
  down: t.Boolean(),
  needs: t.Object({
    tank: Type.Integer(),
    healer: Type.Integer(),
    damage: Type.Integer(),
  }),
  lineup: t.Object({
    tank: t.Array(SeatView),
    healer: t.Array(SeatView),
    melee: t.Array(SeatView),
    ranged: t.Array(SeatView),
    out: t.Array(SeatView),
  }),
  groups: t.Array(
    t.Object({
      number: Type.Integer(),
      reason: t.String(),
      // the party-only effects that run in this group: who runs each, and which members gain from it
      effects: t.Array(
        t.Object({
          id: t.String(),
          name: t.String(),
          ...Says,
          provider: t.String(),
          gains: t.Array(t.String()),
          assumed: t.Boolean(),
          // what the provider must have for it: the effect runs only if they do
          needs: NullableString,
        })
      ),
      members: t.Array(GroupMemberView),
    })
  ),
  buffs: RaidBuffsView,
  changes: t.Array(ChangeView),
});

const RequestView = t.Object({
  id: t.String(),
  bossPosition: t.Optional(Type.Integer()),
  from: t.String(),
  replaces: NullableString,
  status: t.String(),
});

const MyPlanSeat = t.Object({
  role: SlotLiteral,
  party: NullableInteger,
  protected: t.Boolean(),
});

// A leader's removal of a player from this raid: who did it, the reason they gave, and when.
const RemovalView = t.Object({
  by: t.String(),
  reason: NullableString,
  at: t.String(),
});

// the quest chain the raid asks for, for the viewer's faction; no progress when the game has not been read
const EntryView = t.Object({
  name: t.String(),
  start: t.String(),
  progress: t.Union([
    t.Object({
      finished: t.Boolean(),
      questsDone: Type.Integer(),
      questsTotal: Type.Integer(),
      checkedAt: t.String(),
    }),
    t.Null(),
  ]),
});

const MyView = t.Object({
  characterId: t.String(),
  standing: StandingLiteral,
  // the viewer's yes is tentative
  tentative: t.Boolean(),
  picks: t.Array(Type.Integer()),
  entry: t.Union([EntryView, t.Null()]),
  plan: t.Record(t.String(), MyPlanSeat),
  // set when a leader took the viewer out of this raid: they cannot sign up again themself
  removed: t.Nullable(RemovalView),
});

// One step of the gear bar: its name, the gear score it asks for and what that means.
const GearBarView = t.Object({
  name: t.String(),
  score: t.Number(),
  about: t.String(),
});

// The viewer's own gear against the raid's bar.
const MyGearView = t.Object({
  name: t.String(),
  score: t.Nullable(t.Number()),
  itemLevel: t.Nullable(t.Number()),
  verified: t.Boolean(),
  verdict: t.Union([
    t.Literal("ok"),
    t.Literal("below"),
    t.Literal("unmeasured"),
  ]),
  // a leader let the viewer in despite the bar
  letIn: t.Boolean(),
  // the viewer asked to join and the bar turned them away: the leaders see it
  asked: t.Boolean(),
});

const BelowBarView = t.Object({
  characterId: t.String(),
  name: t.String(),
  cls: t.String(),
  score: t.Nullable(t.Number()),
  verified: t.Boolean(),
  signedUp: t.Boolean(),
});

const GearView = t.Object({
  // the raid's gear bar; null when it has none
  bar: t.Nullable(GearBarView),
  // null when the raid has no bar or the viewer has no character here
  mine: t.Nullable(MyGearView),
  // the players under the bar; empty for everyone who does not lead
  below: t.Array(BelowBarView),
});

const RemovedPlayerView = t.Object({
  characterId: t.String(),
  name: t.String(),
  cls: t.String(),
  by: t.String(),
  reason: NullableString,
  at: t.String(),
});

// a signed-up player the game does not list as done with the raid's entry quests; read false: never read
const EntryWaitingView = t.Object({
  characterId: t.String(),
  name: t.String(),
  cls: t.String(),
  read: t.Boolean(),
});

// how reading the viewer's entry quests from the game again went; "off": this server has no keys to read with
export const EntryCheckResponse = t.Object({
  status: t.Union([
    t.Literal("synced"),
    t.Literal("kept"),
    t.Literal("unknown"),
    t.Literal("off"),
  ]),
});

export const GearCheckResponse = t.Object({
  status: t.Union([
    t.Literal("synced"),
    t.Literal("kept"),
    t.Literal("off"),
    t.Literal("missing"),
  ]),
});

export const RaidPageResponse = t.Object({
  raid: t.Object({
    id: t.String(),
    key: t.String(),
    name: t.String(),
    size: Type.Integer(),
    startsAt: t.String(),
    lengthHours: Type.Integer(),
    lengthKnown: t.Boolean(),
    status: t.String(),
    leader: t.String(),
    reserveLimit: Type.Integer(),
    reservePerItem: Type.Integer(),
    settledAt: NullableString,
    canReopen: t.Boolean(),
    shortage: t.Union([ShortageView, t.Null()]),
    // the viewer leads here, and the raid is ahead and misses players: they can ask the community
    canCall: t.Boolean(),
    reservesLocked: t.Boolean(),
    reservesLockOverride: NullableString,
    fill: FillView,
    night: t.Object({
      number: Type.Integer(),
      earlier: NightLink,
      later: NightLink,
      // the viewer leads here, the raid was played, and a boss can still be killed before the weekly reset
      canContinue: t.Boolean(),
    }),
    // the two teams of a raid that was split; null for every other raid
    teams: t.Nullable(
      t.Object({
        letter: t.Union([t.Literal("A"), t.Literal("B")]),
        a: t.String(),
        b: t.String(),
        // the viewer plays in the other team
        inOther: t.Boolean(),
        atOnce: t.Boolean(),
      })
    ),
    // everyone who said yes, with a place or not
    signedUp: Type.Integer(),
    // the viewer leads here, and the raid is ahead and still one team
    canSplit: t.Boolean(),
  }),
  bosses: t.Array(BossView),
  holds: t.Array(
    t.Object({
      itemId: Type.Integer(),
      itemName: t.String(),
      characterId: t.String(),
      heldFor: t.String(),
      reason: NullableString,
      setBy: t.String(),
      setAt: t.String(),
    })
  ),
  requests: t.Array(RequestView),
  me: t.Union([MyView, t.Null()]),
  // the players a leader took out of this raid; empty for everyone who does not lead
  removed: t.Array(RemovedPlayerView),
  // the characters whose yes is tentative: drawn apart in the line-up
  tentative: t.Array(t.String()),
  // the characters a leader put on standby: out of every boss until a leader brings them back
  aside: t.Array(t.String()),
  gear: GearView,
  // the signed-up players who cannot enter yet; empty for everyone who does not lead
  entryWaiting: t.Array(EntryWaitingView),
  record: t.Nullable(
    t.Object({
      lineUp: Type.Integer(),
      played: t.Nullable(Type.Integer()),
      mine: NullableString,
    })
  ),
});

const SaleStatus = t.Union([
  t.Literal("voting"),
  t.Literal("for_sale"),
  t.Literal("rejected"),
  t.Literal("sold"),
]);

const SaleView = t.Object({
  id: t.String(),
  itemId: Type.Integer(),
  itemName: t.String(),
  price: t.Number(),
  note: NullableString,
  status: SaleStatus,
  proposedBy: t.String(),
  yes: Type.Integer(),
  no: Type.Integer(),
  voters: Type.Integer(),
  needed: Type.Integer(),
  myVote: NullableBoolean,
  canVote: t.Boolean(),
  buyer: t.Union([
    t.Object({ characterId: t.String(), name: t.String() }),
    t.Null(),
  ]),
});

const LootItemView = t.Object({
  id: Type.Integer(),
  name: t.String(),
  quality: t.String(),
  slot: t.String(),
  category: t.String(),
  type: NullableString,
  ilvl: NullableInteger,
  classes: t.Array(t.String()),
  onlyClasses: t.Union([t.Array(t.String()), t.Null()]),
  bind: NullableString,
  setName: NullableString,
  level: NullableInteger,
  uniqueEquipped: NullableString,
  link: NullableString,
  icon: NullableString,
  stats: t.Record(t.String(), t.Union([t.Number(), t.String()])),
  bossPosition: Type.Integer(),
  bossName: t.String(),
  // false for what any boss or the trash drops: bossName is then that group's heading
  fromBoss: t.Boolean(),
  // recorded by a raid's report, not in the published loot table
  seen: t.Boolean(),
  canUse: t.Boolean(),
  score: t.Number(),
  upgrade: t.Nullable(t.Object({ percent: t.Number(), over: t.String() })),
  tag: NullableString,
  best: t.Boolean(),
  bestInSlot: t.Boolean(),
  wearing: t.Boolean(),
  reservedBy: t.Array(t.String()),
  reservedByMe: t.Boolean(),
  hold: t.Union([HoldView, t.Null()]),
  sale: t.Union([SaleView, t.Null()]),
});

export const RaidLootResponse = t.Object({
  spec: t.String(),
  cls: t.String(),
  bestInSlot: t.Object({
    total: Type.Integer(),
    inRaid: Type.Integer(),
  }),
  gearReadAt: NullableString,
  wornKnown: t.Boolean(),
  reserveLimit: Type.Integer(),
  reservePerItem: Type.Integer(),
  picks: t.Array(Type.Integer()),
  raidName: t.String(),
  items: t.Array(LootItemView),
});

export const StandingResponse = t.Object({
  standing: t.Union([t.Literal("in"), t.Literal("out")]),
  tentative: t.Boolean(),
  lateCancel: t.Boolean(),
  undoMinutes: t.Number(),
});

export const BossRequestResponse = t.Object({
  id: t.String(),
});

export const BossDecisionResponse = t.Object({
  status: t.Union([t.Literal("approved"), t.Literal("declined")]),
});

export const ReservePicksResponse = t.Object({
  picks: t.Array(Type.Integer()),
});
