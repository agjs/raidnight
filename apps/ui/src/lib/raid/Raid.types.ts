import type { GetBody } from "@/lib/api/client.types";
import type { ClassName, RaidRole } from "@/lib/game/Game.types";
import type { IHold } from "@/lib/loot/loot.types";

/** A boss slot in a line-up: a role, or sitting out. */
export type BossSlot = RaidRole | "out";

export type RaidStatus = "proposed" | "confirmed" | "cancelled";

export interface IRaidInfo {
  /** The scheduled raid's id: the web address and every call use it. */
  id: string;
  key: string;
  name: string;
  size: number;
  date: string;
  start: string;
  /** Null when the leader did not say how long the raid runs: only the start is known. */
  end: string | null;
  status: RaidStatus;
  /** Whether the line-up is settled: places are kept from then on. Before that it plans again with every answer. */
  settled: boolean;
  /** When an unsettled line-up of a confirmed raid settles by itself: date and time, the viewer's. Null otherwise. */
  settles: { date: string; time: string } | null;
  /** A leader can still undo an early settlement: the automatic settle time is ahead. */
  canReopen: boolean;
  /** Open places in a settled line-up. It is only shown: a short raid stays on unless a leader cancels it. */
  shortage: {
    level: "playable" | "critical";
    summary: string;
  } | null;
  /** The viewer leads here, and the raid is ahead and misses players: they can ask the community. */
  canCall?: boolean;
  /** The viewer leads here, and the raid is ahead and one team: they can make it two. */
  canSplit?: boolean;
  /** Everyone who said yes, with a place or not. */
  signedUp?: number;
  leaderName: string;
  guideUrl: string | null;
  /** Entry requirements, e.g. "Drakefire Amulet". */
  requires: string[];
}

/**
 * Where the player stands for a raid. "in" and "out" are explicit answers and always win.
 * "free" and "busy" come from usual times: free means every hour of the raid is in the usual times.
 */
export type Standing = "in" | "out" | "free" | "busy";

export interface IBoss {
  name: string;
  /** Killed on an earlier night of this raid: nobody is planned on it. */
  down?: boolean;
  guideUrl: string | null;
  need: { tanks: number; healers: number; damage: number };
  /** In-game parties of five for this boss, from the line-up. */
  parties: IParty[];
  /** The raid's side of the parties: who runs which totem, aura or pet, and what nobody can run. */
  buffs: IRaidBuffs;
  /** What changes for players from the boss before. Empty for the first boss. */
  changes: ILineUpChange[];
}

/** One in-game party: the ids of the players in it, why it is built that way, and the buffs that run in it. */
export interface IParty {
  number: number;
  reason: string;
  members: string[];
  effects: IPartyEffect[];
}

/** A party-only buff as it runs in one party: who runs it and which members gain. Players are ids. */
/** What a buff does, in words and in numbers: "Armor for the paladin's party", "+735 armor, 30 yd". */
export interface IBuffSays {
  gives: string;
  numbers: string;
}

export interface IPartyEffect extends IBuffSays {
  id: string;
  name: string;
  provider: string;
  gains: string[];
  /** The talent behind it was not read from the game: it is usual for the spec. */
  assumed: boolean;
  /** What the provider must have for it: it runs only if they do. */
  needs: string | null;
}

/** One buff a player is asked to run, for the raid or for their party. */
export interface IAssignedBuff extends IBuffSays {
  id: string;
  name: string;
  /** What the player must have for it: "the Imp out near the tanks". */
  needs: string | null;
  assumed: boolean;
}

export interface IRaidBuffs {
  /** Per provider, in line-up order: what they run. */
  assignments: { playerId: string; buffs: IAssignedBuff[] }[];
  /** Raid-wide buffs that depend on something the planner cannot see; not counted. */
  options: (IBuffSays & {
    id: string;
    name: string;
    playerId: string;
    needs: string;
  })[];
  /** Raid-wide buffs that run but add nothing to one already listed. */
  duplicates: (IBuffSays & {
    id: string;
    name: string;
    playerId: string;
    sameAs: string;
  })[];
  /** Raid-wide buffs nobody in the line-up can run, each with the reason. */
  missing: (IBuffSays & { id: string; name: string; reason: string })[];
}

export interface ILineUpChange {
  playerId: string;
  name: string;
  kind: "in" | "out" | "switch";
  text: string;
}

export interface IRosterPlayer {
  id: string;
  name: string;
  cls: ClassName;
  role: RaidRole;
  isYou: boolean;
  /** Index of the boss this player has protected, or null. */
  protectedBoss: number | null;
  /** One entry per boss, in boss order. Null for a boss killed on an earlier night: nobody plays or sits it out. */
  slots: (BossSlot | null)[];
  /** One flag per boss: a leader pinned this player's place there. Only leaders' screens show the mark. */
  pinned?: boolean[];
  /** Their yes is not sure yet: the frame is drawn apart. */
  tentative?: boolean;
  /** A leader put them on standby: out of every boss until a leader brings them back. */
  aside?: boolean;
}

/** Another night of the same raid: where its page is, and the day it is on. */
export interface INightLink {
  id: string;
  date: string;
}

/** A raid too long for one evening is played over several: which night this is, and the ones around it. */
export interface IRaidNight {
  number: number;
  earlier: INightLink | null;
  later: INightLink | null;
  /** The viewer leads here and the raid can go on another night. */
  canContinue: boolean;
}

/** What a leader decides on before a raid goes on another night. */
export interface INextNight {
  bosses: { position: number; name: string; down: boolean }[];
  /** When the week's raids come back, epoch ms: the next night has to start before. */
  resetsAt: number;
  times: IStartOptions;
}

/** The two teams of a raid that was split, each with a page of its own, and the one this page is. */
export interface IRaidTeams {
  letter: "A" | "B";
  /** The raids of Team A and Team B. */
  a: string;
  b: string;
  /** The viewer plays in the other team, so this page asks them for no answer. */
  inOther: boolean;
  atOnce: boolean;
}

export interface IRaidPlan {
  raid: IRaidInfo;
  /** Null for a raid with one team. */
  teams?: IRaidTeams | null;
  night?: IRaidNight;
  /** How full the raid is, the same sentence the calendar shows. */
  fillSummary: string;
  bosses: IBoss[];
  players: IRosterPlayer[];
  /** Signed up but not in the line-up for any boss. */
  bench: { id: string; name: string; cls: ClassName; aside?: boolean }[];
  /** Items held for players in this raid, shown above the tabs. */
  holds: IHold[];
  yourStanding: Standing;
  /** The viewer's yes is tentative. */
  yourTentative?: boolean;
  /** Set when a leader took the viewer out of this raid: they cannot sign up again themself. */
  yourRemoval?: IRemoval | null;
  /** The players a leader took out of this raid. Only leaders get the list. */
  removed?: IRemovedPlayer[];
  /** The raid's gear bar, the viewer's own gear against it, and for leaders the players under it. */
  gear?: IRaidGear;
  /** The quests the raid asks for to get in, for the viewer's faction. Null when it asks for none. */
  entry?: IRaidEntry | null;
  /** The signed-up players who cannot enter yet. Empty for everyone who does not lead. */
  entryWaiting?: IEntryWaiting[];
  /** Only once the raid is over: how many played, and what happened to the viewer there. */
  record?: IRaidRecord | null;
}

/** One step of the gear bar: its name, the gear score it asks for, and what that means in a line. */
export interface IGearStep {
  name: string;
  score: number;
  about: string;
}

/** The viewer's own gear against a raid's bar. */
export interface IMyGear {
  /** The character's name. */
  name: string;
  score: number | null;
  itemLevel: number | null;
  /** Battle.net confirmed the character: only then can its gear be measured. */
  verified: boolean;
  verdict: "ok" | "below" | "unmeasured";
  /** A leader let the viewer in despite the bar. */
  letIn: boolean;
  /** The viewer asked to join and the bar turned them away: the leaders see it. */
  asked: boolean;
}

/** A player under a raid's gear bar, as its leaders list them. */
export interface IBelowBarPlayer {
  id: string;
  name: string;
  cls: ClassName;
  score: number | null;
  verified: boolean;
  /** Signed up before the bar stood where it stands; false: the bar turned their sign-up away. */
  signedUp: boolean;
}

export interface IRaidGear {
  /** Null when the raid asks for nothing. */
  bar: IGearStep | null;
  /** Null when the raid has no bar or the viewer has no character here. */
  mine: IMyGear | null;
  /** Empty for everyone who does not lead. */
  below: IBelowBarPlayer[];
}

/** A leader's removal of a player from a raid: who did it, and the reason they gave, if any. */
export interface IRemoval {
  by: string;
  reason: string | null;
}

export interface IRemovedPlayer extends IRemoval {
  id: string;
  name: string;
  cls: ClassName;
}

/** The quest chain behind a raid's entry item, and how far the viewer's character is. */
export interface IRaidEntry {
  /** What the chain gives: "Drakefire Amulet". */
  name: string;
  /** Where the viewer's faction starts it. */
  start: string;
  /** Null when the character's quests were never read from the game: unknown, not "nothing done". */
  progress: {
    finished: boolean;
    questsDone: number;
    questsTotal: number;
    checkedAt: string;
  } | null;
}

/** A signed-up player the game does not list as done with the raid's entry quests, as its leaders list them. */
export interface IEntryWaiting {
  id: string;
  name: string;
  cls: ClassName;
  /** False when the character's quests were never read from the game: not known, not "not done". */
  read: boolean;
}

/** What is on record for an ended raid, as one member sees it. */
export interface IRaidRecord {
  /** How many were in the line-up. */
  lineUp: number;
  /** How many came. Null until attendance is marked. */
  played: number | null;
  /** The viewer's own outcome, as the server words it; null when they were not in the raid. */
  mine: string | null;
}

export interface IBossRequest {
  id: string;
  raidId: string;
  fromName: string;
  /** True when the request is the signed-in player's own. */
  mine: boolean;
  onBench: boolean;
  bossIndex: number;
  replacesName: string | null;
  status: "open" | "approved" | "declined";
}

export interface IReserveState {
  /** Item ids the player has reserved for this raid; a double reserve lists its item twice. */
  picks: number[];
  limit: number;
  /** How many of the picks may go on one item: 2 when the raid allows a double reserve. */
  perItem: number;
  started: boolean;
  /** The leader's override; null means follow the raid start. */
  leaderLock: boolean | null;
  locked: boolean;
  /** How many players have picked something, shown to leaders. */
  playersWithPicks: number;
}

/** `have` of `need`: how many a time has against how many the line-up needs. */
export interface IFill {
  have: number;
  need: number;
}

/** `start` is epoch ms; `free` of `pool` players are free then; `filled` when every role can be filled. */
/** How many players are usually free for a raid that starts at one quarter of an hour. */
export interface IStartCount {
  start: number;
  free: number;
  /** The raid already on at that time, if any. */ taken?: string | null;
}

export interface IStartOptions {
  pool: number;
  size: number;
  /** The whole-hour starts, best first: what the picker suggests. */
  rows: (IStartCount & { filled: boolean })[];
  /**
   * Every quarter-hour start in order of time: the count for the exact time a leader picks. Missing from a
   * server started before the page was built; then no count is said.
   */
  quarters?: IStartCount[];
}

export type FactorKey =
  "waited" | "role" | "attendance" | "gear" | "logs" | "prepared" | "crafted";

export type Weights = Record<FactorKey, number>;

export interface IFactor {
  key: FactorKey;
  label: string;
  about: string;
}

/** Minimums for a raid's roster. Null means off. */
export interface IMinimums {
  gearMin: number | null;
  noShowsAllowed: number | null;
  longestWaitSpots: number;
}

export interface IPreset {
  id: string;
  name: string;
  about: string;
  weights: Weights;
  minimums: IMinimums;
  builtIn: boolean;
}

export interface IPriorities {
  factors: IFactor[];
  presets: IPreset[];
  defaultPresetId: string;
  /** The preset in force for this raid, or null when the weights are custom. */
  presetId: string | null;
  weights: Weights;
  minimums: IMinimums;
}

/** Factor values per player, each 0 to 1. Used to preview who comes in under a set of weights. */
export interface IRosterCandidate {
  name: string;
  factors: Record<FactorKey, number>;
}

/** A scheduled raid, for the Lead raid picker. */
export interface IRaidRef {
  raidId: string;
  name: string;
  key: string;
  status: RaidStatus | "done";
  date: string;
  start: string;
  /** Whether the raid is over: ended by a leader or by the planner. A raid in progress is not. */
  finished: boolean;
}

export type AwardHow = "reserve" | "roll" | "held" | "given" | "looted";

export type IRaidDetailBody = GetBody<"/api/raids/{id}">;

export type IScheduledRaidsBody = GetBody<"/api/scheduled-raids">;

export type IBossRequestsBody = GetBody<"/api/raids/{id}/requests">;

export type IReservesBody = GetBody<"/api/raids/{id}/reserves">;

export type IPrioritiesViewBody = GetBody<"/api/lead/raids/{id}/priorities">;

export type IPresetsBody = GetBody<"/api/lead/presets">;
