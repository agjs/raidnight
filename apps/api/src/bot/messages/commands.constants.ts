import type { IRaidLine } from "./commands.types";

export const STATE: Record<IRaidLine["standing"], string> = {
  in: "You are signed up.",
  out: "You said you can't make it.",
  free: "It fits your availability. Can you come?",
  busy: "Outside your availability. Can you come anyway?",
};
