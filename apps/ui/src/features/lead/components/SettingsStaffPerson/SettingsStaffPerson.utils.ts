import type { IMember } from "@/lib/community/Community.types";

/** The community member with this user id, if they have a character in the list. */
export function findMemberOf(
  members: IMember[] | undefined,
  userId: string
): IMember | undefined {
  return members?.find((member) => member.userId === userId);
}
