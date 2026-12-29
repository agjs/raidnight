import type { GetBody } from "@/lib/api/client.types";
import type { paths } from "@/lib/api/schema";

export interface ISession {
  signedIn: boolean;
  setupDone: boolean;
  /**
   * The player has a character but no usual raid times, and has not said they will set them later: the planner
   * would never count them free, so they are asked for the times once.
   */
  timesDue: boolean;
  /** Leaders see the Lead screen and leader controls. */
  isLeader: boolean;
  /** The signed-in player's community role, from the server. Controls are shown from this, not from the screen. */
  role: "admin" | "leader" | "helper" | "member";
  /** The community the page is in, when the player is a member of it. */
  community: { slug: string; name: string; crest?: string } | null;
  /** Every community the player is in. */
  communities: IMyCommunity[];
  /** One of the people who run Raid Night itself. */
  platformOwner: boolean;
}

export interface IMyCommunity {
  slug: string;
  name: string;
  /** The emblem beside its name. */
  crest?: string;
  role: "admin" | "leader" | "helper" | "member";
}

type MeResponse = NonNullable<
  paths["/api/me/"]["get"]["responses"][200]["content"]["application/json"]
>;

/**
 * The player's own record. `usualTimesSet` may be missing: a server started before the page was built does not
 * send it, and then nobody is asked for their times.
 */
export type MeBody = Omit<MeResponse, "usualTimesSet"> & {
  usualTimesSet?: boolean;
};

export type ISessionUser = NonNullable<GetBody<"/api/session">["user"]>;

export type IMyProfileBody = GetBody<"/api/me/profile">;
