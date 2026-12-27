import { SLOT } from "./groups.constants";
import { effect } from "./groups.effects.make";
import { type IEffect } from "./groups.types";

// Hunters and warriors have nothing party-only worth a place; the warlock's Imp has. Mages and rogues bring no aura.
export const HUNTER_EFFECTS: readonly IEffect[] = [
  effect({
    id: "trueshot-aura",
    name: "Trueshot Aura",
    spellId: 20906,
    cls: "Hunter",
    talent: {
      name: "Trueshot Aura",
      tree: "Marksmanship",
      row: 4,
      typicalFor: ["marksmanship"],
    },
    reach: "raid",
    benefits: ["ranged-physical"],
    scoring: "raid",
    gives: "Ranged attack power, so for hunters only",
    numbers: "+90 ranged attack power, 45 yd",
  }),
  effect({
    id: "furious-howl",
    name: "Furious Howl",
    spellId: 24597,
    cls: "Hunter",
    reach: "raid",
    slot: SLOT.pet,
    benefits: ["melee", "tank"],
    scoring: "raid",
    needs: "wolf pet",
    gives: "Melee attack power around the hunter's wolf",
    numbers: "+84 melee attack power, 15 yd around the wolf",
  }),
  effect({
    id: "aspect-of-the-pack",
    name: "Aspect of the Pack",
    spellId: 13159,
    cls: "Hunter",
    reach: "party",
    slot: SLOT.aspect,
    scoring: "none",
    gives: "Run speed for the party, dazed when hit: for travel only",
    numbers: "+30% speed",
  }),
  effect({
    id: "aspect-of-the-wild",
    name: "Aspect of the Wild",
    spellId: 20190,
    cls: "Hunter",
    reach: "raid",
    slot: SLOT.aspect,
    scoring: "situational",
    gives: "Nature resistance",
    numbers: "+60 Nature resistance, 30 yd",
  }),
];

export const WARRIOR_EFFECTS: readonly IEffect[] = [
  effect({
    id: "battle-shout",
    name: "Battle Shout",
    spellId: 25289,
    cls: "Warrior",
    reach: "raid",
    benefits: ["melee", "tank"],
    scoring: "raid",
    gives: "Melee attack power",
    numbers: "+140 melee attack power, 20 yd (30 with Booming Voice)",
  }),
];

export const WARLOCK_EFFECTS: readonly IEffect[] = [
  effect({
    id: "blood-pact",
    name: "Blood Pact",
    spellId: 11767,
    cls: "Warlock",
    reach: "party",
    slot: SLOT.demon,
    benefits: ["tank"],
    scoring: "party",
    needs: "Imp out",
    gives: "Stamina for the warlock's party while the Imp is out",
    numbers: "+54 Stamina, 30 yd around the Imp",
  }),
  effect({
    id: "paranoia",
    name: "Paranoia",
    spellId: 19480,
    cls: "Warlock",
    reach: "party",
    slot: SLOT.demon,
    scoring: "none",
    gives: "Stealth detection from the Felhunter",
    numbers: "As if 6 levels higher",
  }),
  effect({
    id: "fire-shield",
    name: "Fire Shield",
    spellId: 11771,
    cls: "Warlock",
    reach: "single",
    slot: SLOT.demon,
    benefits: ["tank"],
    scoring: "assigned",
    verified: false,
    gives: "The Imp's damage shield on one player of the warlock's party",
    numbers: "13 Fire damage per hit taken, 3 min",
  }),
];

export const MAGE_EFFECTS: readonly IEffect[] = [
  effect({
    id: "arcane-brilliance",
    name: "Arcane Brilliance",
    spellId: 23028,
    cls: "Mage",
    reach: "raid",
    benefits: ["mana-user"],
    scoring: "long",
    gives: "Intellect",
    numbers: "+31 Intellect, 1 hour",
  }),
];
