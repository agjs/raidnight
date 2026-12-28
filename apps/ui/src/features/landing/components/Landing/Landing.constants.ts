export const LANDING_COPY = {
  eyebrow: "For raiders with jobs, kids and bedtimes",
  headlineFirst: "Still raiding.",
  headlineSecond: "Just not teenagers anymore.",
  lead: "Jobs, kids, partners. Life changed, and a fixed raid schedule no longer fits. Say when you're free and keep killing raid bosses, around the life you have.",
  signInWithDiscord: "Sign in with Discord",
  noAccount: "No new account, no password. We only see your Discord name.",
  // Discord refuses to sign in an account whose email is not verified, with a message that names no reason
  verifyFirst: "Discord asks for a verified email on your account first.",
  creedEyebrow: "How it works",
  creedHeadlineFirst: "A community,",
  creedHeadlineSecond: "not a second job.",
  stepLabel: "Step",
  howLink: "Read how it all works",
  howPath: "/how-it-works",
  addonLink: "Get the in-game addon"
} as const;

export const LANDING_STEPS = [
  {
    title: "Sign in with Discord",
    text: "One click. The bot can then message you."
  },
  { title: "Add your character", text: "Name, class and the roles you play." },
  {
    title: "Share your availability",
    text: "The days and hours you can usually raid. The bot asks only when something changes."
  }
] as const;

export const LANDING_CREED = [
  {
    icon: "times",
    title: "Raids happen when enough people are free",
    text: "No fixed raid nights. The planner finds the time that suits the most players and proposes it."
  },
  {
    icon: "crown",
    title: "Each raid's leader decides what matters",
    text: "Waiting your turn, showing up, gear: the leader sets the priorities, and the line-up follows them."
  },
  {
    icon: "help",
    title: "You can always ask why",
    text: "Picked, swapped or benched, the answer names the players and the numbers. No private spreadsheets."
  }
] as const;
