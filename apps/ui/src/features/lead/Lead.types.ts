import type { GetBody } from "@/lib/api/client.types";
import type { PublicState, StaffRole } from "@/lib/community/Community.types";
import type { ClassName } from "@/lib/game/Game.types";
import type { IFill, IRaidInfo } from "@/lib/raid/Raid.types";

/** A small rich-text document: paragraphs, bullet lists, bold and italic. The same tree the editor works on. */
export type RulesInline =
  | { type: "text"; text: string; marks?: { type: "bold" | "italic" }[] }
  | { type: "hardBreak" };
export type RulesBlock =
  | { type: "paragraph"; content?: RulesInline[] }
  | {
      type: "bulletList" | "orderedList";
      content: { type: "listItem"; content: RulesBlock[] }[];
    };
export interface IRulesDoc {
  type: "doc";
  content: RulesBlock[];
}

/** What an admin edits about the community's page. */
export interface ICommunitySettings {
  slug: string;
  name: string;
  /** The crest it wears, and the ones to choose from. */
  crest?: string;
  crests?: { key: string; name: string }[];
  about: string | null;
  discordUrl: string | null;
  gameInvite: string | null;
  /** The admin's wish to be public. It takes effect when Raid Night has approved the page. */
  listed: boolean;
  publicState: PublicState;
}
export interface IReadiness {
  players: {
    characterId: string;
    name: string;
    cls: string;
    role: string;
    benched: boolean;
    gear: number | null;
    flags: string[];
  }[];
}
/** What one spec is usually told to bring to a raid, with who in the community makes each thing. */
export interface ICraftGuide {
  /** "class/spec" of the list shown, the viewer's own, and every spec there is a list for. */
  spec: string;
  yours: string | null;
  /** The viewer's second spec, when they have one. */
  second: string | null;
  specs: string[];
  players: number;
  known: number;
  source: string;
  fetched: string;
  groups: {
    key: string;
    label: string;
    rows: { note: string | null; options: ICraftOption[] }[];
  }[];
  /** Every recipe the community's players know, by the profession that makes it. */
  professions: {
    name: string;
    players: number;
    recipes: (ICraftAbout & { name: string; makers: ICraftOption["makers"] })[];
  }[];
}
/** What a tooltip says about one craftable thing. */
export interface ICraftAbout {
  icon: string | null;
  use: string | null;
  type: string | null;
  rarity: string | null;
  /** Ready lines for crafted gear and enchants: slot, armor, stats, effects. */
  lines: string[];
  /** What one craft is made from, and how many it makes when more than one. */
  needs: { name: string; count: number }[];
  makes: number | null;
  skill: number | null;
}
export interface ICraftOption extends ICraftAbout {
  name: string;
  /** The guide's first choice; the others on its row stand in for it. */
  best: boolean;
  /** The game's picture of the item. */
  icon: string | null;
  use: string | null;
  /** The source's kind of item: Flasks, Elixirs, Food & Drink, or Enchant. */
  type: string | null;
  /** The profession that makes it; null when players do not craft it. */
  craft: string | null;
  /** Where it comes from when nobody crafts it. */
  from: string | null;
  makers: {
    characterId: string;
    name: string;
    surname: string;
    cls: string;
    altName?: string;
  }[];
}
/** Someone asking to join the community, with the characters they play. */
export interface IJoinRequest {
  id: string;
  name: string;
  realName: string | null;
  message: string | null;
  createdAt: string;
  characters: { firstName: string; cls: ClassName; spec: string }[];
}

export interface IStartCandidate {
  id: string;
  date: string;
  start: string;
  end: string;
  playersFree: number;
  playerPool: number;
  tanks: IFill;
  healers: IFill;
  damage: IFill;
  /** Core players free at this time. */
  core: number;
  best: boolean;
  confirmed: boolean;
}

export interface IDayBest {
  day: string;
  start: string;
  playersFree: number;
  playerPool: number;
}

export interface IStartTimes {
  raid: IRaidInfo;
  candidates: IStartCandidate[];
  weekBest: IDayBest[];
  rankRules: string[];
  /** Players who have given no answer for this raid, out of everyone with a character. */
  /** Players whose usual hours fit and who have not answered (count, names); `others` have not answered either but are not usually free. */
  unanswered: {
    count: number;
    others: number;
    names: string[];
    pool: number;
    /** Those of `count` who can be asked now: nobody is asked twice within a day. */ askable: number;
    /** The players the bot cannot message, by name, and how many players the community has in all. */
    unreachable: string[];
    players: number;
  };
}

/** A cancelled raid that a restore can bring back (it has not started). */
export interface ICancelledRaid {
  id: string;
  name: string;
  startsAt: string;
  restoresTo: "proposed" | "confirmed";
}

/** A member the community removed. */
export interface IRemovedMember {
  userId: string;
  name: string;
  removedAt: string;
}

/** How long a new invite link works: fixed choices, never typed. */
export type InviteExpiry = "never" | "7d" | "30d";

export interface IStaffMember {
  userId: string;
  name: string;
  role: StaffRole;
}

export interface ILineUpSize {
  label: string;
  tanks: number;
  healers: number;
  damage: number;
}

export interface ILeaderSettings {
  lineUps: ILineUpSize[];
  corePercent: number;
  overflowPercent: number;
  protectedBossesPerPlayer: number;
  softReservesPerPlayer: number;
  /** How many of those may go on one item: 2 allows a double reserve. */
  softReservesPerItem: number;
  lateDropHours: number;
  longestWaitSpots: number;
  askAboutChanges: string;
  proposeTimes: string;
  /** Hours a player has to answer a spot offer. */
  spotOfferWaitHours: number;
  /** Minutes a player has to answer a replacement offer. */
  replacementOfferWaitMinutes: number;
}

export type IJoinRequestsBody = GetBody<"/api/admin/join-requests">;

export type IRosterCandidatesBody = GetBody<"/api/lead/raids/{id}/candidates">;

export type IStartTimesBody = GetBody<"/api/lead/raids/{id}/times">;

export type IUnansweredBody = GetBody<"/api/lead/raids/{id}/unanswered">;

export type ILeaderSettingsBody = GetBody<"/api/lead/settings">;

export type ILineUpSettingsBody = GetBody<"/api/lead/line-up-settings">;
