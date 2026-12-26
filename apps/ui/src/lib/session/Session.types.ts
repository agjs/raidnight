import type { GetBody } from "@/lib/api/client.types";
import type { paths } from "@/lib/api/schema";

export interface ISession {
  signedIn: boolean;
  setupDone: boolean;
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

export type MeBody = NonNullable<
  paths["/api/me/"]["get"]["responses"][200]["content"]["application/json"]
>;

export type ISessionUser = NonNullable<GetBody<"/api/session">["user"]>;

export type IMyProfileBody = GetBody<"/api/me/profile">;
