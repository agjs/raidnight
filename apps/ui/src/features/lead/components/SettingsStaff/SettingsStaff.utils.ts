import type { IStaffMember } from "@/features/lead/Lead.types";

/** The people who have a say in raids: leaders and helpers, not plain members. */
export function leadersAndHelpers(staff: IStaffMember[]): IStaffMember[] {
  return staff.filter((person) => person.role !== "member");
}
