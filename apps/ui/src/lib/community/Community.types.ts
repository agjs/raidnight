import type { GetBody } from "@/lib/api/client.types";
import type { IGameView } from "@/lib/character/Character.types";
import type { ClassName } from "@/lib/game/Game.types";

/** Private: invite link only. Waiting / declined: asked to be public. Public: approved, listed for everyone. */
export type PublicState = "private" | "waiting" | "public" | "declined";

export type MemberStanding = "Core" | "Regular" | "New";

export type CommunityRole = "Leader" | "Helper" | "Member";

export interface IMember {
  id: string;
  /** The community user id: the admin routes (role, remove) use it. */
  userId: string;
  name: string;
  cls: ClassName;
  attended: number;
  of: number;
  noShows: number;
  benched: number;
  gear: number;
  standing: MemberStanding;
  role: CommunityRole;
  /** The signed-in player themselves, and whoever started the community: neither can be demoted or removed here. */
  you?: boolean;
  owner?: boolean;
  /** An admin, who is shown as a leader in the role list. */
  admin?: boolean;
  /** The leader's pin for this player: "in" makes them core, "out" hides them, null leaves it to the numbers. */
  pin: "in" | "out" | null;
}

/** The invite link: the code, the full URL a player opens to join, and when it stops working (null: never). */
export interface IInviteLink {
  code: string;
  url: string;
  expiresAt: string | null;
}

/** Any non-removed user, for the staff list and the add-a-helper search. */
export type StaffRole = "admin" | "leader" | "helper" | "member";

export interface IServerProfile {
  characterId: string;
  userId: string;
  name: string;
  surname: string;
  cls: string;
  spec: string;
  secondSpec: string | null;
  region: string;
  faction: string;
  verified?: boolean;
  game?: IGameView | null;
  realName: string | null;
  about: string | null;
  cover: string;
  armoryUrl: string;
  memberSince: string | null;
  attended: { attended: number; of: number } | null;
  professions: {
    name: string;
    makes: string;
    skill: number | null;
    maxSkill: number | null;
    source: string;
  }[];
}

export type ILeadPlayersBody = GetBody<"/api/lead/players">;
