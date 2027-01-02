import { type Role } from "../roles/roles.types";

/*
 * In-game parties of five for one boss, built around what each player brings. Pure and deterministic.
 * The game facts are in groups.effects*.ts, the weights in groups.weights.constants.ts, and the reasoning in
 * docs/product/party-effects.md.
 */

// Points spent in one talent tree, as the Battle.net sync stores them: the tree's name and a total, no single talents.
export interface ITalentTree {
  name: string;
  points: number;
}

// What is stored about a character that decides what it brings: its class, its two specs and its talent trees.
export interface IGroupCharacter {
  cls: string;
  mainRole: Role;
  spec: string;
  secondRole: Role | null;
  secondSpec: string | null;
  talents: readonly { active: boolean; trees: readonly ITalentTree[] }[] | null;
}

/*
 * One player on one boss. Without a class the player brings nothing and is placed by role alone. Without a spec the
 * class's usual spec for the role is taken. `trees` are the talent points of the spec played; null or missing means
 * they are not known, and a talent that is usual for the spec is then assumed.
 */
export interface IPlaying {
  id: string;
  role: Role;
  cls?: string;
  spec?: string;
  trees?: readonly ITalentTree[] | null;
}

// Who an effect reaches. "target-party": a heal that lands on its target's party, wherever the caster sits.
export type Reach = "party" | "target-party" | "raid" | "single" | "self";

/*
 * What the party builder does with an effect.
 * party: arranges parties around it. raid: covers it once for the raid. cohesion: a heal around a chosen target, said to
 * land on that target's party: a small reason to seat players who take damage together in one party. situational: depends on the boss, known but not scored.
 * long: a raid-wide buff cast before the pull. assigned: one target, chosen by the leader. none: no use in a raid.
 */
export type Scoring =
  "party" | "raid" | "cohesion" | "situational" | "long" | "assigned" | "none";

// The groups of players an effect helps. A player can be in several; the highest weight among them counts.
export type Profile =
  | "tank"
  | "melee"
  | "ranged-physical"
  | "caster-damage"
  | "healer"
  | "spirit-healer"
  | "shaman-healer"
  | "mana-user"
  | "everyone";

export type Uptime = "always" | "cooldown" | "proc";

// "verified": the game client's data or Blizzard's notes say so. "inferred": unchanged from Classic, not tested.
export type Evidence = "verified" | "inferred";

// What a radius is measured from. A totem can be dropped between the camps; a caster or a pet stands in one.
export type Anchor = "caster" | "totem" | "pet" | "target";

// A talent an effect needs. `row` 4 means 15 points in `tree`. `typicalFor`: the specs assumed to take it.
export interface ITalentNeed {
  name: string;
  tree: string;
  row: number;
  typicalFor: readonly string[];
}

export interface IEffect {
  id: string;
  name: string;
  // the spell in the game client's data, so that anyone can check the entry
  spellId: number;
  cls: string;
  // the specs that can use it at all (a form, a role); empty: every spec of the class
  specs: readonly string[];
  talent: ITalentNeed | null;
  reach: Reach;
  // one effect per slot and player at a time: a totem element, the paladin's aura, the druid's form, the pet
  slot: string | null;
  benefits: readonly Profile[];
  // whether two of the same in one party add up, and whether that was confirmed or is taken over from Classic
  stacks: boolean;
  stacksEvidence: Evidence;
  // how far it reaches in yards, and what that is measured from; null: no limit that matters
  radius: number | null;
  from: Anchor;
  // effects with the same word here do not add to each other: the raid gets the value of one of them
  overlap: string | null;
  // runs by itself whenever the player plays the spec, like a druid's form aura
  innate: boolean;
  uptime: Uptime;
  scoring: Scoring;
  // what the player must have for it, which the planner cannot see: "a wolf that knows it"
  needs: string | null;
  verified: boolean;
  gives: string;
  numbers: string;
}

// How sure the planner is that a player has an effect.
export type Basis = "known" | "points" | "assumed";

// An effect one player can bring on this boss.
export interface IBrought {
  effect: IEffect;
  basis: Basis;
}

export interface IPartyEffect {
  id: string;
  name: string;
  // what it does, in words and in numbers: "Armor for the paladin's party", "+735 armor, 30 yd"
  gives: string;
  numbers: string;
  // the player who runs it
  provider: string;
  // the party members who gain from it
  gains: string[];
  assumed: boolean;
  // what the provider must have for it; the effect runs only if they do
  needs: string | null;
}

export interface IParty {
  number: number;
  members: string[];
  reason: string;
  effects: IPartyEffect[];
}

export interface IRaidEffect {
  id: string;
  name: string;
  provider: string;
  // how many players in this line-up gain from it
  gains: number;
  assumed: boolean;
}

export interface IMissingEffect {
  id: string;
  name: string;
  // what it does, in words and in numbers: "Armor for the paladin's party", "+735 armor, 30 yd"
  gives: string;
  numbers: string;
  reason: string;
}

// One effect a player is asked to run, for the raid or for their party.
export interface IAssigned {
  id: string;
  name: string;
  // what it does, in words and in numbers: "Armor for the paladin's party", "+735 armor, 30 yd"
  gives: string;
  numbers: string;
  reach: Reach;
  // what the player must have for it; they run it only if they do
  needs: string | null;
  // the talent behind it was not read from the game: it is usual for the spec
  assumed: boolean;
}

// What one player is asked to run: "Mana Spring Totem", "Devotion Aura".
export interface IAssignment {
  player: string;
  effects: IAssigned[];
}

export interface IAssumption {
  player: string;
  talent: string;
}

// A raid-wide effect that depends on something the planner cannot see: "if Ashfall has a wolf that knows it".
export interface IRaidOption {
  id: string;
  name: string;
  // what it does, in words and in numbers: "Armor for the paladin's party", "+735 armor, 30 yd"
  gives: string;
  numbers: string;
  provider: string;
  gains: number;
  needs: string;
}

// A raid-wide effect that runs but adds nothing to another that is covered: the same 3% crit twice.
export interface IRaidDuplicate {
  id: string;
  name: string;
  // what it does, in words and in numbers: "Armor for the paladin's party", "+735 armor, 30 yd"
  gives: string;
  numbers: string;
  provider: string;
  sameAs: string;
}

export interface IRaidSummary {
  covered: IRaidEffect[];
  // possible, not counted
  options: IRaidOption[];
  duplicates: IRaidDuplicate[];
  missing: IMissingEffect[];
  assignments: IAssignment[];
  assumptions: IAssumption[];
}

export interface IGroupPlan {
  parties: IParty[];
  raid: IRaidSummary;
  // the value of the party effects and of the seating, as the optimiser counts it
  score: number;
}
