import type { IStaffMember } from "@/features/lead/Lead.types";

/** Members who can be made a helper or leader, narrowed by a name search (case ignored, blank search shows all). */
export function membersToAdd(
  people: IStaffMember[],
  query: string
): IStaffMember[] {
  const needle = query.trim().toLowerCase();

  return people.filter((person) => {
    if (person.role !== "member") {
      return false;
    }

    if (needle === "") {
      return true;
    }

    return person.name.toLowerCase().includes(needle);
  });
}
