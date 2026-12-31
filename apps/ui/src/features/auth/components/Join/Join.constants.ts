export const JOIN_COPY = {
  invitation: "Invitation",
  youAreInvited: "You are invited",
  youAreInvitedToRaid: "You are invited to a raid",
  expired: "This link has expired",
  noLongerWorks: "This link no longer works",
  askLeader: "Ask a leader of the community for the current one.",
  seeAllCommunities: "See all communities",
  join: "Join",
  signInWithDiscord: "Sign in with Discord",
  whatHappensNext: "What happens next",
  fallbackName: "the community",
  noMembersLine: "A new raiding community, planned around when you are free.",
  signInTitle: "Sign in with Discord",
  signInText:
    "No new account and no password. Discord asks for a verified email on your account first.",
  characterKeptTitle: "Your character comes with you",
  characterKeptText:
    "Nothing to set up again: same character, same availability.",
  makeCharacterTitle: "Make your character",
  makeCharacterText: "Name, class and spec, as in the game. It takes a minute.",
  sayWhenTitle: "Say when you can raid",
  sayWhenText:
    "Switch on your days once. Raids are proposed for the hours most players are free.",
  botTitle: "The bot messages you on Discord",
  botText:
    "When a raid is planned you get one message and answer with a button."
} as const;

export const JOIN_ICONS = {
  signIn: "chat",
  seeAll: "users",
  join: "tick",
  character: "tick",
  makeCharacter: "users",
  sayWhen: "times",
  bot: "bell"
} as const;
