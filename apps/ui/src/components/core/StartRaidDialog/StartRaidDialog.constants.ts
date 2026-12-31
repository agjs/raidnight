export const TITLE_ID = "start-raid-title";

// null hours: nobody knows yet. Players are then asked to keep about three hours free and see only the start.
export const LENGTHS = [
  { hours: null, label: "Not sure" },
  { hours: 2, label: "2h" },
  { hours: 3, label: "3h" },
  { hours: 4, label: "4h" },
  { hours: 5, label: "5h" }
] as const;

export const COPY = {
  heading: "Where to next?",
  subheading: "Pick the raid and the time.",
  raidSection: "Raid",
  raidGroup: "Raid",
  whenSection: "When",
  lengthSection: "How long",
  lengthGroup: "How long the raid runs",
  gearSection: "Gear needed",
  optional: "optional",
  lengthUnknown: "Players see the start time and keep about 3 hours free.",
  lengthKnown: "Players see the start and the end:",
  discordNote: "Every player is asked on Discord.",
  going: "Going",
  players: "players",
  boss: "boss",
  bosses: "bosses",
  createPrefix: "Create it: ",
  pickTime: "Pick a time",
  pickRaid: "Pick a raid",
  cancel: "Cancel"
} as const;
