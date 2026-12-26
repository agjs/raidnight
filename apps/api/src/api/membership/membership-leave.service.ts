import { AUDIT_ACTIONS, auditLogService } from "../../lib/audit-log";
import { depart } from "./membership-departure.service";
import { nowMs } from "../../lib/time/now";

// A member leaves a community on their own. Same effect as a removal, but no notice and the decision says they left.
export async function leaveCommunity(
  communityId: string,
  userId: string,
  now: number = nowMs()
): Promise<{ ok: true; droppedFrom: number }> {
  const result = await depart(communityId, userId, { how: "left" }, now);

  void auditLogService.record({
    userId,
    communityId,
    action: AUDIT_ACTIONS.MEMBERSHIP_LEFT,
    metadata: { droppedFrom: result.droppedFrom },
  });

  return result;
}
