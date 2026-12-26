import { type ISitRecord } from "../roster/roster.types";

export const GROUP_WORD: Record<ISitRecord["group"], string> = {
  tank: "tanks",
  healer: "healers",
  damage: "damage players",
};
