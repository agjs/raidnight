import { type Role, type Group } from "./roles.types";

export function groupOf(role: Role): Group {
  return role === "tank" || role === "healer" ? role : "damage";
}
