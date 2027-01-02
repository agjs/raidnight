export const TITLE_ID = "split-raid-title";

export const COPY = {
  title: "Split into two teams",
  who: "Who goes where",
  when: "When Team B raids",
  sameTime: "Same time",
  otherTime: "Another time",
  sameHint: "Everyone keeps the answer they gave.",
  otherHint:
    "The players of Team B are asked again: until they answer, their yes is tentative.",
  leads: "Who leads Team B",
  ask: "Ask for the missing players",
  askHint:
    "Members who can fill Team B's open places and haven't answered get a message on Discord.",
  after: "You can move anyone between the teams afterwards.",
  submit: "Make two teams",
  pickTime: "Pick a time",
  cancel: "Cancel"
} as const;

export const MODES = [
  {
    mode: "fill",
    label: "Fill Team A first",
    hint: "Team A gets a full raid, in the order people signed up. Everyone else is in Team B."
  },
  {
    mode: "even",
    label: "Even teams",
    hint: "Tanks, healers and damage are shared out evenly."
  },
  {
    mode: "hand",
    label: "By hand",
    hint: "Both teams start empty, and you put everyone where you want them."
  }
] as const;
