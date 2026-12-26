/*
 * Community checks, in the order the run has always used: invites, staff, cancel and restore, removed members.
 */
import type { ISmokeContext } from "../context";
import { runCommunityInviteChecks } from "./communityInvite";
import { runCommunityRaidChecks } from "./communityRaids";
import { runCommunityRemovedChecks } from "./communityRemoved";
import { runCommunityStaffChecks } from "./communityStaff";

export async function runCommunityChecks(ctx: ISmokeContext): Promise<void> {
  await runCommunityInviteChecks(ctx);
  await runCommunityStaffChecks(ctx);
  await runCommunityRaidChecks(ctx);
  await runCommunityRemovedChecks(ctx);
}
