export const PARTS = [
  { id: "profile", label: "Profile", icon: "players" },
  { id: "raids", label: "Your raids", icon: "raid" },
  { id: "account", label: "Account", icon: "settings" }
] as const;

export const COPY = {
  fallbackCommunity: "your community",
  navLabel: "Your page",
  editProfile: "Edit profile",
  seeingPrefix: "This is what everyone in",
  seeingSuffix: "sees.",
  welcome: "/welcome"
} as const;
