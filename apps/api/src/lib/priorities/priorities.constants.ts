import { type FactorKey, type IMinimums } from "./priorities.types";

// Factors, presets and scoring. Pure. Factor values are 0 to 1; a preset's weights are 0 to 10.
export const FACTORS = [
  {
    key: "waited",
    label: "Waited longest",
    about: "Benched and sat-out players go first, the longest waiting first.",
  },
  {
    key: "role_need",
    label: "Fills a role we are short on",
    about:
      "Tanks, healers and damage are filled in the order the line-up needs them.",
  },
  {
    key: "attendance",
    label: "Shows up",
    about: "Attendance over the last 6 weeks.",
  },
  {
    key: "gear",
    label: "Geared for their spec",
    about: "Gear score for the spec they will play.",
  },
  {
    key: "logs",
    label: "Results in logs",
    about: "Per-boss results from public logs, when a log exists.",
  },
  {
    key: "prepared",
    label: "Prepared",
    about: "Has read the guide and brought the consumables.",
  },
  {
    key: "crafted",
    label: "Crafted for the raid",
    about: "Can make a consumable or item the raid needs.",
  },
] as const;

/*
 * Factors with no data source yet. They are hidden from the Priorities screen, presets' descriptions and the
 * "Why?" text, and the server ignores their weights (they come back as 0). The code for them stays above.
 * When a data source exists, delete the key from this list and the factor comes back everywhere.
 */
export const NO_DATA_YET: readonly FactorKey[] = ["prepared", "crafted"];

export const DEFAULT_MINIMUMS: IMinimums = {
  gearMin: null,
  noShowsAllowed: 1,
  longestWaitSpots: 2,
};

export const DEFAULT_PRESET_SLUG = "balanced";
