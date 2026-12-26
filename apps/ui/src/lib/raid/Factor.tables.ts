import type { FactorKey } from "@/lib/raid/Raid.types";

export const FACTOR_FROM_SERVER: Record<string, FactorKey> = {
  waited: "waited",
  role_need: "role",
  attendance: "attendance",
  gear: "gear",
  logs: "logs",
  prepared: "prepared",
  crafted: "crafted"
};

export const FACTOR_TO_SERVER: Record<FactorKey, string> = {
  waited: "waited",
  role: "role_need",
  attendance: "attendance",
  gear: "gear",
  logs: "logs",
  prepared: "prepared",
  crafted: "crafted"
};
