export const REGIONS = ["EU", "US", "KR", "TW"] as const;

export const FACTIONS = ["Horde", "Alliance"] as const;

/** What the Battle.net sign-in came back with, said once on the first screen. */
export const OUTCOME_COPY: Partial<Record<string, string>> = {
  cancelled:
    "Battle.net sign-in was cancelled. Try again, or type your character in.",
  failed:
    "Battle.net could not be reached. Try again, or type your character in.",
  taken: "That Battle.net account is linked to another player.",
  linked:
    "That Battle.net account has no WoW: Forever characters. Type yours in."
};

export const COPY = {
  insteadLink: "Bring it from Battle.net instead",
  recommended: "Recommended",
  bringFromBattlenet: "Bring it from Battle.net",
  nothingToType: "Nothing to type",
  verifiedAsYours: "Verified as yours",
  onlyListSeen: "We only see your character list",
  orPrefix: "or",
  typeItIn: "type it in yourself",
  verifyLater: "and verify it later.",
  whichOne: "Which one do you raid with?",
  notInList: "It is not in this list: type it in",
  levelPrefix: "Level",
  verifiedTitle: "On your Battle.net account",
  verifiedWithBattlenet: "verified with Battle.net",
  notVerifiedYet: "not verified yet",
  pickAnother: "Pick another",
  pickFromBattlenet: "Pick from Battle.net",
  verifyWithBattlenet: "Verify with Battle.net",
  changeDetails: "Change name, region, faction or class",
  surnameLabel: "Surname",
  firstNameLabel: "First name",
  regionHeading: "Region",
  factionHeading: "Faction",
  classHeading: "Class",
  mainSpec: "Main spec",
  secondSpec: "Second spec",
  optional: "optional",
  noneName: "None",
  noneHint: "One role only",
  moveNote: "Lets leaders move you to another role on a boss that needs it.",
  previewHeading: "How you appear in a raid",
  yourName: "Your name",
  secondSpecPrefix: "second spec",
  battlenetLoginPath: "/api/auth/battlenet/login"
} as const;

export const STEP_CLASS = {
  alt: "mt-[18px] mb-0 mx-0",
  altTop: "mt-0 mb-[18px] mx-0",
  altUnder: "mt-3 mb-0 mx-0",
  narrow: "max-w-[620px]",
  said: "flex items-center gap-[9px] mt-0 mb-4 mx-0 text-[14px] text-fg-soft [&_.ico]:size-[15px] [&_.ico]:flex-none [&_.ico]:text-brass",
  // the wrapper of the "Recommended" label: its room above and below
  recommended: "block mt-[6px] mb-[10px] [&:not(:first-child)]:mt-[32px]",
  why: "flex flex-wrap gap-x-5 gap-y-1.5 mt-[14px] mb-0 mx-0 p-0 list-none text-[13.5px] text-muted",
  whyItem:
    "inline-flex items-center gap-1.5 [&_.ico]:size-[13px] [&_.ico]:text-brass",
  or: "flex flex-wrap items-center gap-1.5 mt-[34px] mb-0 mx-0 text-[15px] text-muted",
  whichHeading: "mt-0 mb-1 mx-0 text-[22px] leading-[1.15]",
  list: "mt-3 border-t border-hairline",
  rowNoIcon: "size-10 rounded-full bg-card-raised",
  grow: "min-w-0 flex-1",
  rowName: "block text-[17px]",
  rowSurname: "text-fg",
  rowDetail: "block mt-0.5 text-[13px] text-muted",
  picked:
    "flex items-center gap-[14px] pb-[18px] border-b border-hairline max-[640px]:flex-wrap",
  // on a phone the name keeps most of the row, so the buttons go under it
  pickedText: "min-w-0 flex-1 max-[640px]:min-w-[60%]",
  pickedName: "block text-[22px] tracking-[-.02em]",
  pickedDetail: "block mt-0.5 text-[13.5px] text-muted",
  verified:
    "inline-grid size-[.62em] min-h-4 min-w-4 place-items-center ml-[.3em] rounded-full bg-brass align-[.12em] text-ink [&_.ico]:size-[62%] [&_.ico]:[stroke-width:3]",
  fieldGap: "mt-[22px]",
  grid: "grid grid-cols-[1fr_1fr] gap-x-4 gap-y-[14px] max-[700px]:grid-cols-[1fr]",
  gridGap: "mt-[22px]",
  choices: "flex flex-wrap gap-2",
  tiles: "grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2",
  // "optional" after a heading: quieter and set a little apart
  optional:
    "inline ml-2 px-2.5 py-[9px] cursor-pointer rounded-[10px] tracking-[.08em] text-dim hover:bg-card",
  note: "flex items-center gap-2 mt-1 mb-[14px] mx-0 text-[13.5px] text-dim",
  // the form beside how the character will look in a line-up; the preview goes first on a narrow screen
  setup:
    "grid grid-cols-[minmax(0,1fr)_280px] items-start gap-12 max-[800px]:grid-cols-[1fr] max-[800px]:gap-6 @max-[700px]:grid-cols-[1fr] @max-[700px]:gap-6",
  preview: "sticky top-6 max-[800px]:static max-[800px]:order-[-1]",
  previewLine: "mt-2.5 mb-0 mx-0 text-left text-[13.5px] text-muted"
} as const;
