import type { IPermissions } from "@/lib/community/permissions.types";
import type { ISession } from "@/lib/session/Session.types";

export function permissionsOf(
  session: Pick<ISession, "role"> | null | undefined
): IPermissions {
  const role = session?.role ?? "member";
  const leader = role === "leader" || role === "admin";
  const helper = role === "helper" || leader;

  return {
    lead: helper,
    plan: leader,
    attendance: helper,
    pin: leader,
    changeRoles: role === "admin",
    settings: role === "admin"
  };
}
