import { type Anchor, type Profile } from "./groups.types";

type Weights = Record<string, Partial<Record<Profile, number>>>;

/*
 * What one effect is worth to one player who gains from it, on one scale for all effects. The numbers are
 * judgement, from what each effect gives at level 60 (docs/product/party-effects.md has the figures). Only their
 * order and rough size matter: a healer's mana totem (4) outweighs a caster's (2), which outweighs seating by
 * where players stand (at most 0.05 for a pair). A player in several groups counts once, with the highest weight.
 */

/*
 * Party-only effects: these decide who sits with whom.
 */
export const PARTY_WEIGHTS: Weights = {
  /*
   * 25 mana per 5 sec for the whole fight. It is the strongest lasting party-only effect in Forever, and a healer
   * who runs dry stops the raid, so a healer counts twice a caster. Hunters, paladins and shamans in melee use it less.
   */
  "mana-spring-totem": { healer: 4, "caster-damage": 2, "mana-user": 1 },
  /*
   * About 1450 mana every five minutes: over a fight close to Mana Spring again, but only from a shaman with 15
   * points in Restoration, and it stands in for Mana Spring while it is down. Both reach 30 yards from the totem.
   */
  "mana-tide-totem": { healer: 3, "caster-damage": 1.5, "mana-user": 0.5 },
  /*
   * 11 health every 2 sec is very little at level 60. It is here so that a shaman in a party with no mana users
   * still has a Water totem to drop.
   */
  "healing-stream-totem": { tank: 0.5, melee: 0.5 },
  /*
   * +15% Spirit for the whole party wherever it stands (100 yards), close to always up, and two of them do not add
   * up (Blizzard's hotfix notes of 16 November 2026). Spirit is mana while casting only for specs with a talent for
   * it: in full for healing priests (Meditation, Spiritual Guidance) and Restoration druids (Reflection); about
   * half for Restoration shamans, whose Mindfulness is listed at 50% but reads 5% in the client data; little for
   * Holy paladins (Reverence 30%, little Spirit on their gear); next to nothing for mages and warlocks, and no
   * damage spec turns Spirit into damage.
   */
  "dark-inspiration": {
    "spirit-healer": 4,
    "shaman-healer": 2,
    healer: 0.5,
    "caster-damage": 0.1,
  },
  /*
   * 10% of the priest's Shadow damage as healing on each party member within 30 yards of the priest (half of what
   * it was in Classic). Worth something only where damage comes in steadily: tanks and melee. Each Shadow priest's
   * Embrace heals on its own, so two of them in one party count twice.
   */
  "vampiric-embrace": { tank: 1.5, melee: 1 },
  /*
   * +735 armor. For a tank that is the largest party-only survival effect; melee are hit seldom.
   */
  "devotion-aura": { tank: 5, melee: 0.5 },
  /*
   * 20 Holy damage to whatever hits a tank: a little threat and damage, for a second paladin in the tanks' party.
   */
  "retribution-aura": { tank: 1 },
  /*
   * 35% chance that a cast is not pushed back. It matters when the raid takes damage while casting; a healer's
   * late heal costs more than a caster's late bolt.
   */
  "concentration-aura": { healer: 2, "caster-damage": 1.5 },
  /*
   * +54 Stamina, about 540 health, within 30 yards of the Imp. Second only to Devotion Aura for a tank. Counted for
   * tanks only, and shown as "if": the warlock has to keep the Imp out, which costs them their usual demon, and
   * has to leave it near the tanks.
   */
  "blood-pact": { tank: 4 },
};

/*
 * Raid-wide effects: these decide which totem, aura or pet each provider is asked to run when one player cannot
 * run two of them (Windfury and Grace of Air are both Air totems). The value of an effect is the sum over the
 * players of this line-up who gain, so a raid of hunters picks Grace of Air and a raid of warriors picks Windfury.
 */
export const RAID_WEIGHTS: Weights = {
  /*
   * 20% chance of an extra attack with +246 attack power: the largest melee effect in the game. A shaman's own
   * Windfury Weapon works beside it (Blizzard's hotfix notes of 10 November 2026).
   */
  "windfury-totem": { melee: 5, tank: 3 },
  // +140 melee attack power
  "battle-shout": { melee: 3, tank: 2 },
  // +53 Strength: about 106 attack power for a warrior, and block value for a tank
  "strength-of-earth-totem": { melee: 2, tank: 2 },
  // +89 Agility: critical strikes for melee and hunters, dodge and armor for a tank
  "grace-of-air-totem": { melee: 2, "ranged-physical": 2, tank: 1.5 },
  /*
   * +3% critical strike chance of every kind, for everyone within 45 yards. Leader of the Pack and Moonkin Aura are
   * the same aura in the client data and are reported not to add up: the raid is given the value of one of them.
   */
  "leader-of-the-pack": { everyone: 1.5 },
  "moonkin-aura": { everyone: 1.5 },
  // +90 ranged attack power: hunters only
  "trueshot-aura": { "ranged-physical": 2 },
  /*
   * +84 melee attack power within 15 yards of the wolf. Never counted as covered: it needs a wolf with the ability
   * trained, and a Marksmanship hunter may run without a pet. It is offered as an option.
   */
  "furious-howl": { melee: 1.5, tank: 1 },
  /*
   * 17 to 55 Fire damage per main-hand hit. Reported not to apply beside Windfury Totem, so it is covered only when
   * Windfury Totem is not.
   */
  "flametongue-totem": { melee: 1 },
};

/*
 * A party member who stands in the other camp than the provider (tanks and melee at the boss, everyone else at
 * range, 20 to 35 yards apart) counts for this share of an effect that reaches 30 yards or less. A totem can be
 * dropped between the camps and then reaches both. An aura is centred on its caster, and Blood Pact on the Imp,
 * which stands with its warlock: at that distance they reach the other camp only some of the time. An effect with a
 * longer reach (Dark Inspiration, 100 yards) counts in full for everyone.
 */
export const NEAR_YARDS = 30;

export const REACH_SHARE: Record<Anchor, number> = {
  totem: 0.9,
  caster: 0.6,
  pet: 0.6,
  target: 1,
};

/*
 * Seating by where players stand: a tie-breaker, weaker than any buff. Tanks and melee take damage together, and so
 * do the players at range. Prayer of Healing, Wild Growth and Light's Vigil heal around a chosen target, wherever
 * the healer sits; their text says "the target and their party", and if that is so they land on more of the players
 * who need them when those players share a party. The client data shows no party limit, so this is not settled and
 * is given little: per pair of party members who stand together a base, plus a share for each healer in the
 * line-up with such a heal, up to COHESION_HEALERS. Moving one player changes at most four pairs, 0.2 in all, which
 * is less than any party effect is worth to one player it is meant for.
 */
export const COHESION_BASE = 0.02;

export const COHESION_PER_HEALER = 0.01;

export const COHESION_HEALERS = 3;
