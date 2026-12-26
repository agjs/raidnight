import { type Departure } from "./membership-removal.types";

// Pure: the decision line and its rules for each character of someone who leaves or is removed.
export function departureNotice(
  how: Departure,
  communityName: string
): { title: string; rules: string[] } {
  if (how.how === "left") {
    return {
      title: `Left ${communityName}`,
      rules: ["Your past attendance stays. The invite link brings you back."],
    };
  }

  return {
    title: `Removed from ${communityName} by ${how.byName}`,
    rules: [
      "Your past attendance stays. You need the invite link to come back, unless an admin restores you.",
    ],
  };
}
