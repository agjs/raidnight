import { type IEffect } from "./groups.types";

type Given = Pick<
  IEffect,
  "id" | "name" | "spellId" | "cls" | "reach" | "scoring" | "gives" | "numbers"
> &
  Partial<IEffect>;

/*
 * One entry of the table. What is left out is the common case: any spec, no talent, no slot, always up, checked,
 * two of the same do not add up (taken over from Classic unless the entry says it was confirmed).
 */
export function effect(given: Given): IEffect {
  return {
    specs: [],
    talent: null,
    slot: null,
    benefits: ["everyone"],
    stacks: false,
    stacksEvidence: "inferred",
    radius: null,
    from: "caster",
    overlap: null,
    innate: false,
    uptime: "always",
    needs: null,
    verified: true,
    ...given,
  };
}
