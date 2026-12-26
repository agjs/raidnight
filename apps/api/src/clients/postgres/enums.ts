import { pgEnum } from "drizzle-orm/pg-core";
import { ROLE } from "../../lib/membership/membership-roles.constants";

export const appRole = pgEnum("app_role", [
  ROLE.admin,
  ROLE.leader,
  ROLE.helper,
  ROLE.member,
]);

export const roleKind = pgEnum("role_kind", [
  "tank",
  "healer",
  "melee",
  "ranged",
]);

export const raidStatus = pgEnum("raid_status", [
  "proposed",
  "confirmed",
  "done",
  "cancelled",
]);

export const answerKind = pgEnum("answer_kind", ["in", "out"]);

export const attendanceResult = pgEnum("attendance_result", [
  "attended",
  "late",
  "cancelled_in_time",
  "no_show",
]);

export const jobStatus = pgEnum("job_status", [
  "queued",
  "running",
  "done",
  "failed",
]);

export const requestStatus = pgEnum("request_status", [
  "open",
  "approved",
  "declined",
]);

export const offerStatus = pgEnum("offer_status", [
  "open",
  "accepted",
  "passed",
  "expired",
]);
