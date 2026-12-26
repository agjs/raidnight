/* Copy and sizes for the Organize page. Literal values only. */

export const PLAYED_SHOWN = 4;
export const NAMES_SHOWN = 3;
export const HOUR_MS = 3_600_000;
export const DAY_MS = 86_400_000;
export const SPOTS_SHARE_FOR_SHORT = 0.8;

export const ORGANIZE_COPY = {
  heading: "Organize",
  intro: "Run your raids from here.",
  fallbackCommunity: "Your community",
  calendarPath: "/calendar",
  organizePath: "/organize",
  raidsLabel: "Raids",
  noRaidTitle: "No raid yet",
  noRaidBody: "Start one: pick the raid and the time."
} as const;

export const SECTION_TITLES = {
  when: "When",
  signups: "Sign-ups",
  ready: "Ready?",
  night: "Raid night"
} as const;

export const WHEN_COPY = {
  noTimeSet: "No time set yet.",
  pickDateTime: " Pick the date and time; players are told at once.",
  raidStarted: ". The raid has started.",
  playersTold: ". Players have been told.",
  pickAnother: "Pick another date or time.",
  pickDate: "Pick a date and a time.",
  timePassed: "That time has passed.",
  isOnThen: "is on then.",
  usuallyFree: "usually free.",
  everyoneAskedAgain: "Everyone is asked again.",
  playersToldAtOnce: "Players are told at once.",
  howConfirmed:
    "Everyone was asked on Discord. Moving it asks them again, because a yes for one time is not a yes for another.",
  howUnconfirmed:
    "Once it has a time, everyone is asked on Discord whether they can come.",
  moveRaid: "Move the raid",
  confirm: "Confirm",
  movedTo: "Moved to",
  confirmedFor: "Confirmed for"
} as const;

export const PLAYERS_COPY = {
  howSettled:
    "Settled: nobody is moved any more. A player who drops is replaced by an offer; a new yes takes an open place for their role or waits on standby.",
  howNeedsYes: "Only a pressed yes counts: usual hours never sign anyone up.",
  tooFewRaid: " Too few for a full raid, and a leader chose to run it anyway.",
  askedToday: "Asked within the last day.",
  cannotReach: "The bot cannot reach",
  onDiscord: "on Discord.",
  nudgeNobody: "They were all asked within the last day.",
  nudgeOne: "Asked again on Discord.",
  proceedDone: "The raid goes ahead short.",
  reopenDone: "Reopened. The line-up follows the answers again.",
  settleDone: "Line-up settled. Everyone was told their place.",
  goAhead: "Go ahead anyway",
  reopen: "Reopen the line-up",
  settleNow: "Settle the line-up now",
  arrange: "Arrange the line-up",
  whoFirst: "Who plays first"
} as const;

export const READY_COPY = {
  shows: "Shows each player once they are in.",
  looksReady: "Everyone in the line-up looks ready.",
  everyone: "Everyone:",
  nothingElse: "Nothing else stands out.",
  has: "has",
  have: "have",
  somethingMore: "something more to sort out.",
  plainFacts:
    "Plain facts from the game and our own records. Nothing here stops anyone playing."
} as const;

export const NIGHT_COPY = {
  live: "The raid is on. End it when you are done: attendance opens and players are asked if they came.",
  needsTime: "Needs a time first.",
  reserves: ". Reserves lock at the start; you end it here afterwards.",
  cancel: "Cancel this raid",
  end: "End the raid"
} as const;
