import type * as schema from "../../clients/postgres/schema";
import type { IGroupCharacter } from "../../lib/groups/groups.types";
import type { Role } from "../../lib/roles/roles.types";
import type { Slot } from "../../lib/lineup-edit/lineup-edit.types";

export interface ICharacterRow {
  id: string;
  userId: string;
  userName: string;
  timeZone: string;
  firstName: string;
  surname: string;
  region: string;
  faction: string;
  cls: string;
  mainRole: Role;
  secondRole: Role | null;
  switchOk: boolean;
  spec: string;
  secondSpec: string | null;
  gearScore: number | null;
  // how the talent points are spent in each spec, from the game; null until the character has been read
  talents: IGroupCharacter["talents"];
  corePin: string | null;
}

export interface IFacts {
  attended: number; // attended or late, in the last 6 weeks
  of: number; // raids rostered in the last 6 weeks
  benched: number; // all time
  noShows: number; // all time
  lateCancels: number; // all time
  logs: number; // results in logs: average boss rank over the last six weeks, 0 to 1
  gear: number | null;
  core: boolean;
  isNew: boolean;
}

export type RaidRow = typeof schema.scheduledRaids.$inferSelect;

export interface ISignup {
  character: ICharacterRow;
  answer: "in" | "out" | null;
  answerLate: boolean;
  tentative: boolean; // the yes is not sure yet
  setAside: boolean; // a leader left them out of both teams: on standby, whatever the planner would do
  free: boolean;
  pinned: "in" | "out" | null;
  counted: boolean; // on the roster list for planning
}

// role is validated to a line-up slot where the row is read, so the rest of the code never sees free text
export type PlanRow = Omit<typeof schema.planEntries.$inferSelect, "role"> & {
  role: Slot;
  pinned: boolean;
  pinnedParty: number | null;
};

export interface IChange {
  id: string;
  name: string;
  kind: "in" | "out" | "switch";
  from?: string;
  to?: string;
}

export type LineupPinRow = typeof schema.lineupPins.$inferSelect;

export type BisEntryRow = typeof schema.bisEntries.$inferSelect;
