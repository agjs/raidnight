export const COPY = {
  changePrefix: "Change ",
  close: "Close",
  swapPlaces: "Swap places",
  swapWithOther: "Swap with the other player",
  swapWithLabel: "Swap places with…",
  thenPick: "Then pick the other player",
  markTentative: "Mark as tentative",
  markTentativeHint: "They might come",
  markSure: "Mark as sure",
  markSureHint: "They said they are coming",
  toStandby: "Move to standby",
  toStandbyHint: "Out of every boss until you bring them back",
  fromStandby: "Back into the line-up",
  fromStandbyHint: "The planner finds them a place",
  removeFromRaid: "Remove from raid…",
  removeHint: "Out of every boss; they are told why",
  sittingOut: "Sitting out ",
  on: " on ",
  checking: "Checking the moves",
  failed: "Could not load the moves.",
  cannotSwap: "These two cannot swap places here.",
  noMoves: "No other moves for this player.",
  openPrefix: "Open ",
  profileSuffix: "'s profile"
} as const;

/**
 * The area a click may land in without closing the menu: the slot it opens from. A press on a toast never
 * reaches the page (Toast), so its Undo needs no entry here.
 */
export const MENU_AREA = ".lu-slot";
