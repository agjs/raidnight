import { requireValue } from "../../../lib/collections/require";
import { type ISeedCalendar } from "./dev-seed.calendar";
import { type Role } from "../../../lib/roles/roles.types";

/** One sample player, as the seed wrote them: the ids the later steps refer to. */
export interface ISamplePerson {
  name: string;
  index: number;
  userId: string;
  characterId: string;
  classKey: string;
  mainRole: Role;
  spec: string;
}

/** Everything the later seed steps need from the people step. */
export interface ISampleCast {
  communityId: string;
  /** When the sample happens: see dev-seed.calendar.ts. */
  calendar: ISeedCalendar;
  people: Map<string, ISamplePerson>;
}

export function personNamed(cast: ISampleCast, name: string): ISamplePerson {
  return requireValue(cast.people.get(name), `sample person ${name}`);
}

export function characterIdOf(cast: ISampleCast, name: string): string {
  return personNamed(cast, name).characterId;
}

export function userIdOf(cast: ISampleCast, name: string): string {
  return personNamed(cast, name).userId;
}

export function mainRoleOf(cast: ISampleCast, name: string): Role {
  return personNamed(cast, name).mainRole;
}

export function classOf(cast: ISampleCast, name: string): string {
  return personNamed(cast, name).classKey;
}
