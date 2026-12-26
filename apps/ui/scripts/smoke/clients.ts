/*
 * Signs in the four sample users, one typed API client each. Each client carries its own session cookie.
 */
import { createApiClient } from "@/lib/api/client";

import { sessionCookie, withCookie } from "./devUsers";

export type TSmokeClient = ReturnType<typeof createApiClient>;

export interface ISmokeClients {
  member: TSmokeClient;
  leader: TSmokeClient;
  admin: TSmokeClient;
  other: TSmokeClient;
}

export async function signInClient(
  origin: string,
  displayName: string
): Promise<TSmokeClient> {
  return createApiClient(
    origin,
    withCookie(await sessionCookie(origin, displayName))
  );
}

export async function signInClients(origin: string): Promise<ISmokeClients> {
  const member = await signInClient(origin, "Quill");
  const leader = await signInClient(origin, "Vexa");
  const admin = await signInClient(origin, "Brakk");
  const other = await signInClient(origin, "Mendra");

  return { member, leader, admin, other };
}
