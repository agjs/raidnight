import { type Profile } from "./groups.types";

type Weights = Record<string, Partial<Record<Profile, number>>>;

/*
 * What one effect is worth to one player who gains from it, on one scale for all effects. The numbers are
 * judgement, from what each effect gives at level 60 (docs/product/party-effects.md has the figures). Only their
 * order and rough size matter: a healer's mana totem (4) outweighs a caster's (2), which outweighs seating by
 * role (at most 0.3 for a pair). A player in several groups counts once, with the highest weight.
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
   * points in Restoration, and it stands in for Mana Spring while it is down.
   */
  "mana-tide-totem": { healer: 3, "caster-damage": 1.5, "mana-user": 0.5 },
  /*
   * 11 health every 2 sec is very little at level 60. It is here so that a shaman in a party with no mana users
   * still has a Water totem to drop.
   */
  "healing-stream-totem": { tank: 0.5, melee: 0.5 },
  /*
   * +15% Spirit, close to always up. Spirit is mana for priests and druids who heal, so a Shadow priest belongs with
   * them. Other healers and casters gain a little from Spirit between casts.
   */
  "dark-inspiration": {
    "spirit-healer": 4,
    healer: 0.5,
    "caster-damage": 0.5,
  },
  /*
   * 10% of the priest's Shadow damage as healing on each party member (half of what it was in Classic). Worth
   * something only where damage comes in steadily: tanks and melee.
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
   * +54 Stamina, about 540 health. Second only to Devotion Aura for a tank. Counted for tanks only: keeping the Imp
   * out costs the warlock damage, so no warlock is asked to do it for a party without a tank.
   */
  "blood-pact": { tank: 4 },
};

/*
 * Raid-wide effects: these decide which totem, aura or pet each provider is asked to run when one player cannot
 * run two of them (Windfury and Grace of Air are both Air totems). The value of an effect is the sum over the
 * players of this line-up who gain, so a raid of hunters picks Grace of Air and a raid of warriors picks Windfury.
 */
export const RAID_WEIGHTS: Weights = {
  // 20% chance of an extra attack with +246 attack power: the largest melee effect in the game
  "windfury-totem": { melee: 5, tank: 3 },
  // +140 melee attack power
  "battle-shout": { melee: 3, tank: 2 },
  // +53 Strength: about 106 attack power for a warrior, and block value for a tank
  "strength-of-earth-totem": { melee: 2, tank: 2 },
  // +89 Agility: critical strikes for melee and hunters, dodge and armor for a tank
  "grace-of-air-totem": { melee: 2, "ranged-physical": 2, tank: 1.5 },
  // +3% critical strike chance of every kind, for everyone within 45 yards
  "leader-of-the-pack": { everyone: 1.5 },
  // the same +3%; whether it adds to Leader of the Pack is not known, and nothing here depends on it
  "moonkin-aura": { everyone: 1.5 },
  // +90 ranged attack power: hunters only
  "trueshot-aura": { "ranged-physical": 2 },
  // +84 melee attack power within 15 yards of the wolf
  "furious-howl": { melee: 1.5, tank: 1 },
  // 17 to 55 Fire damage per main-hand hit; whether it applies beside Windfury Totem is not known
  "flametongue-totem": { melee: 1 },
};

/*
 * A totem or aura reaches 30 yards from where its owner stands. A party member who stands elsewhere (a healer at
 * range in a melee shaman's party) is counted at this share, so a provider is first seated with players who stand
 * where they stand.
 */
export const OUT_OF_REACH = 0.75;

/*
 * Seating by where players stand, weaker than any buff. Tanks and melee take damage together, and so do the players
 * at range; a heal on "the target's party" (Prayer of Healing, Wild Growth, Light's Vigil, Chain Heal) lands on
 * more of the players who need it when they share a party. Counted per pair of party members who stand together:
 * a base, plus a share for each healer in the line-up who has such a heal, up to COHESION_HEALERS of them.
 */
export const COHESION_BASE = 0.15;

export const COHESION_PER_HEALER = 0.05;

export const COHESION_HEALERS = 3;
