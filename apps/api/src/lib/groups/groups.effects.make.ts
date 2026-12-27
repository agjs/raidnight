import { type IEffect } from "./groups.types";

type Given = Pick<
  IEffect,
  "id" | "name" | "spellId" | "cls" | "reach" | "scoring" | "gives" | "numbers"
> &
  Partial<IEffect>;

// One entry of the table. What is left out is the common case: any spec, no talent, no slot, always up, checked.
export function effect(given: Given): IEffect {
  return {
    specs: [],
    talent: null,
    slot: null,
    benefits: ["everyone"],
    stacks: false,
    uptime: "always",
    shortRange: false,
    needs: null,
    verified: true,
    ...given,
  };
}
