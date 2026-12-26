export const FULL_DAY_NAME = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
  Sun: "Sunday"
} as const;

/** Shown in the weekly check when no usual times are set yet. */
export const EXAMPLE_DAY_LINE = {
  day: "Wednesday",
  range: "20:00 to 23:00"
} as const;

/** The day the first raid is said to fall on when none is planned. */
export const EXAMPLE_FIRST_DAY = "Sunday";

export const ROLE_LABEL = {
  tank: "Tank",
  healer: "Healer",
  damage: "Damage"
} as const;

export const COPY = {
  lead: "You are set up. Here is how a raid week goes.",
  note: "Nothing to press here: these are examples of what the bot sends you on Discord.",
  weeklyWhen: "Every Monday",
  weeklyWhat: "It asks only whether this week is different",
  weeklyIntro: "Weekly check. Your usual times:",
  weeklyQuestion: "Is anything different this week?",
  raidWhen: "When a raid is planned",
  raidWhat:
    "A leader picks the time and you are asked. Only a pressed yes signs you up",
  raidConfirmed: "is confirmed for",
  raidFitIntro: "Your usual hours fit. Can you come?",
  signedWhen: "Once you said yes",
  signedWhat:
    "You soft reserve the items you want. They lock when the raid starts",
  signedIntro: "You are signed up for",
  signedTold: "Places are told",
  signedTellTail: "at 20:00.",
  reservesOpen: "Soft reserves are open: pick up to 2 items.",
  lineupWhen: "A day before the raid",
  lineupWhat:
    "The line-up settles and you hear your place. With more players than spots, players take turns between bosses",
  lineupIntro: "You have a spot in",
  lineupRole: "Role:",
  lineupBosses:
    ". You play 7 of 9 bosses and sit out 2, so that Hollow gets a turn.",
  outWhen: "If you can't make it after all",
  outWhat:
    "One tap. Your place is offered to the next player, who has to take it",
  outIntro: "You said you can't make",
  outKept: "A slip? Your place is kept for 5 minutes.",
  raidName: "The Barrow Deeps",
  raidTime: "20:00",
  at: "at",
  dayBefore: "the day before",
  saturday: "Saturday",
  messageHeading: "Message the bot yourself",
  messageWhere:
    "Open your Discord chat with Raid Night and type in plain words, any time. For example:",
  commandHeading: "Or type a command in that chat",
  site: "This site shows the same things in more detail: the full line-up, every item, your record.",
  examples: [
    "can't make Sunday",
    "free Friday from 20 to 23",
    "when is the next raid?"
  ],
  examplesLabel: "Example of a Discord message from Raid Night",
  dmWho: "Raid Night",
  dmWhere: "in your Discord messages",
  dmExample: "Example",
  dmButtonsLabel: "Buttons under the message in Discord:"
} as const;

export const BUTTONS = {
  weekly: ["Nothing changed", "Change a day"],
  raid: ["I can make it", "Can't make it", "Open the raid"],
  signed: ["Can't make it", "Pick my reserves", "Open the raid"],
  lineup: ["Can't make it", "Open the raid"],
  out: ["Put me back in", "Open the raid"]
} as const;

export const COMMANDS = [
  { command: "/raids", text: "planned raids and where you stand" },
  { command: "/status", text: "your spot in the next raid" },
  { command: "/reserves", text: "your reserve picks" },
  { command: "/times", text: "your usual raid times" },
  { command: "/why", text: "why the plan looks the way it does" },
  { command: "/cancel", text: "say you can't make a raid" },
  { command: "/messages", text: "stop or start the bot's messages" }
] as const;
