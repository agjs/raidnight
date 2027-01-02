/** Every line a player profile shows. Kept together so the wording can be read in one place. */
export const COPY = {
  verified: "Verified",
  verifiedTitle:
    "Verified with Battle.net: this character is on the player's own account",
  armory: "Armory",
  alsoPlays: "Also plays",
  goesBy: "Goes by",
  inThisCommunity: "In this community",
  inCommunity: "In",
  memberSince: "Member since",
  raidsLastSix: "Raids, last six weeks",
  attendedOf: "attended",
  noneYet: "None yet",
  gearScore: "Gear score",
  gearScoreTitle: "The gear score the game's addons show",
  itemLevel: "Average item level",
  itemLevelTitle: "The average item level of the gear worn",
  talents: "Talents",
  playingNow: "Playing now",
  secondSpec: "Second spec",
  professions: "Professions",
  noProfessionsYet: "None yet.",
  addCraft: "Add what you can craft",
  noProfessionsAdded: "None added yet.",
  gear: "Gear",
  readFromGame: "read from the game every day, last on",
  verifyWithBattleNet: "Verify with Battle.net",
  verifyTail: " to show your gear, talents and recipes here.",
  gearNotRead: "Gear and talents are not read from the game yet.",
  recipeSingular: "recipe",
  recipePlural: "recipes"
} as const;

export const SEPARATOR = " · ";

/**
 * Class strings the parts of a profile share.
 */
export const PROFILE_CLASS = {
  grid: "grid",
  row: "border-t border-hairline py-2.5",
  rowLabel: "block text-[12.5px] text-dim",
  rowValue: "mt-px block text-[15.5px] text-fg"
} as const;
