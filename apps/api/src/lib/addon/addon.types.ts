import type { HOWS } from "./addon.constants";

export type Unpacked =
  { ok: true; value: unknown } | { ok: false; error: string };

// ---------- the plan (site to addon) ----------
export interface IPlanPlayer {
  id: string;
  n: string;
  s: string;
  c: string;
  r: string;
  b?: true;
}

export interface IAddonPlan {
  v: 1;
  kind: "plan";
  made: number;
  raid: {
    id: string;
    name: string;
    key: string;
    at: number;
    size: number;
    community: string;
  };
  players: IPlanPlayer[];
  // g: the in-game groups for this boss, group 1 first, each a list of player numbers. Left out when the site has none.
  bosses: { p: number; n: string; a: string[]; in: number[]; g?: number[][] }[];
  /*
   * x: players of p with a further reserve on the item, once for each (a double reserve is one entry)
   * b: the position of the boss that drops the item, when one boss of this raid does
   */
  reserves: { i: number; n: string; p: number[]; x?: number[]; b?: number }[];
  holds: { i: number; n: string; p: number; b?: number }[];
  // Items the raid sells instead of rolling for, with the price in gold.
  sales: { i: number; n: string; g: number }[];
}

export interface IPlanInput {
  raid: {
    id: string;
    name: string;
    key: string;
    startsAt: Date;
    size: number;
    community: string;
  };
  madeAt: Date;
  players: {
    id: string;
    firstName: string;
    surname: string;
    cls: string;
    role: string;
    benched: boolean;
  }[];
  /*
   * Per boss, the characters who play it. Characters not on the roster are left out.
   * groups: character id to in-game group number (1 to 8), for those who play.
   */
  bosses: {
    position: number;
    name: string;
    aliases: string[];
    playing: string[];
    groups?: ReadonlyMap<string, number>;
  }[];
  reserves: { itemId: number; itemName: string; characterId: string }[];
  holds: { itemId: number; itemName: string; characterId: string }[];
  // which boss drops an item, by item id: only items a boss of the raid drops
  bossOf?: ReadonlyMap<number, number>;
  sales: { itemId: number; itemName: string; priceGold: number }[];
}

export type How = (typeof HOWS)[number];

export interface IReportPerson {
  n: string;
  c: string | null;
  id: string | null;
  first: number;
  last: number;
}

export interface IReportPull {
  e: number;
  n: string;
  p: number | null;
  t: number;
  d: number;
  kill: boolean;
  in: number[];
  dead: number[];
  dmg: [number, number][] | null;
  heal: [number, number][] | null;
  taken: [number, number][] | null;
  // How often each person died during the pull. Null when the addon could not count deaths: unknown, never zero.
  died: [number, number][] | null;
}

export interface IReportCheck {
  t: number;
  rows: [number, boolean, boolean][];
}

export interface IReportLoot {
  i: number;
  n: string;
  t: number;
  to: number;
  how: How;
  e: number | null;
  p: number | null;
  rolls: [number, number][];
}

export interface IAddonReport {
  v: 1;
  kind: "report";
  raid: string | null;
  addon: string;
  start: number;
  end: number;
  people: IReportPerson[];
  pulls: IReportPull[];
  checks: IReportCheck[];
  loot: IReportLoot[];
}

export type ReadReport =
  { ok: true; report: IAddonReport } | { ok: false; error: string };

// ---------- what a report means for a raid ----------
export interface IRosterChar {
  id: string;
  firstName: string;
  surname: string;
  benched: boolean;
}

export interface IBossRef {
  id: number;
  position: number;
  name: string;
  aliases: string[];
}

export type AttendanceResult =
  "attended" | "late" | "cancelled_in_time" | "no_show";

export interface IOutcome {
  // One per roster character who was meant to play. `was` is what is recorded now.
  attendance: {
    characterId: string;
    name: string;
    result: AttendanceResult;
    was: AttendanceResult | null;
    changes: boolean;
  }[];
  // Everyone the report saw who is on the roster, benched players included.
  presence: {
    characterId: string;
    firstSeen: number;
    lastSeen: number;
    checks: number;
    flasks: number;
    food: number;
  }[];
  bossResults: {
    bossId: number;
    characterId: string;
    pulls: number;
    kills: number;
    deaths: number;
    damage: number;
    healing: number;
    damageTaken: number;
  }[];
  loot: {
    itemId: number;
    itemName: string;
    characterId: string | null;
    playerName: string;
    bossId: number | null;
    how: How;
    rolls: { name: string; roll: number }[];
    at: number;
  }[];
  // Names the report saw that are not on this raid's roster.
  strangers: string[];
  summary: {
    attended: number;
    late: number;
    noShow: number;
    kills: number;
    wipes: number;
    items: number;
    bossesUnknown: string[];
  };
}
