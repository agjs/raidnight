-- What each role does on every boss of Hyjal Summit from Anara Chillwind on.
-- How a line is written: see Bosses.types.lua.
local _, ns = ...
---@class FeaturesBosses
---@field HYJAL_END RaidNightBossGuide[]
local Bosses = ns.module("Features.Bosses")

Bosses.HYJAL_END = {
  {
    id = "anara-chillwind",
    name = "Anara Chillwind",
    everyone = {
      "Starfall: all run 15 yards clockwise together",
      "Mark on you: outer edge, dispel, walk away",
      "Black hole: never touch it, it kills",
      "Singularity: stay far from the middle",
    },
    tank = {
      "Start at the ring's north edge, walk her clockwise",
      "Fire on you: go into the ring, 20 yards from all",
      "Fire on the other tank: taunt at once",
      "After Lunar Cascade: take her to the south edge",
    },
    healer = {
      "Marks: dispel only at the outer edge",
      "Tank's Fire: dispel once 20 yards from the raid",
      "Lunar Cascade: everyone full, big cooldowns",
    },
    melee = {
      "Astral Bulwark: keep hitting, it blocks nothing",
      "Lunar Cascade: stand south of her, run back in",
      "Save damage cooldowns for the Umbral half",
    },
    ranged = {
      "Stand outside the stone ring, 3 yards apart",
      "Lunar Cascade: stack on her south side",
    },
  },
  {
    id = "elder-minderel",
    name = "Elder Minderel",
    everyone = {
      "Don't hit Minderel until Ala'ro is healed",
      "Lunar Rage: get 12 yards from that Huntress",
      "Lucent Beam: walk off your spot",
      "Part two: burn Minderel each time he is frozen",
    },
    tank = {
      "One Huntress each, 30 yards apart",
      "Hold the Sentinels, never the bears",
      "Part two: face Minderel away from the raid",
      "Faerie Fire: other tank taunts",
    },
    healer = {
      "First heal on Ala'ro starts the fight",
      "Hold Ala'ro under full until both Huntresses die",
      "Part two: heal Moonfire, cure Bloom",
      "Druids: remove Enfeeble within 10 seconds",
    },
    melee = {
      "Start on Sylandris",
      "Lunar Rage: switch to the other Huntress",
      "Bears: take turns to stun them",
      "Cyclone: step out of its line, it comes back",
    },
    ranged = {
      "Two per side: kill the Talon druids",
      "Hunters: slow and kite every bear",
      "Mages: remove Enfeeble within 10 seconds",
      "Mages: save Fire for when he is frozen",
    },
  },
  {
    id = "tracker-stillwind",
    name = "Tracker Stillwind",
    everyone = {
      "Trap under you: get 3 yards away in 3 seconds",
      "Howling Wind: stand on the middle ice",
      "Owl in the air: walk toward it, away from edges",
      "Multi-Shot: step sideways",
    },
    tank = {
      "Hold him near the middle, face him away",
      "Pierce Armor: other tank taunts",
      "No Pierce Armor: swap at 2 Chilling Blades",
      "15%: he enrages, use cooldowns",
    },
    healer = {
      "Serrated Barb: heal the 5 bleeding players first",
      "Tank full before every fire half",
      "Stand between the melee and the ranged",
    },
    melee = {
      "Stand at his back, 5 yards from the tank",
      "Wind over: step off the ice",
      "15%: use every cooldown",
    },
    ranged = {
      "Stay 12 to 18 yards out, a little apart",
      "Before the wind: one player springs the middle trap",
      "Wind over: step off the ice",
      "15%: use every cooldown",
    },
  },
  {
    id = "council-of-thorns",
    name = "Council of Thorns",
    everyone = {
      "Hurricane: walk out at once, even mid-cast",
      "Barkskin on your target: switch to another druid",
      "They share health, so any druid counts",
    },
    tank = {
      "One tank per druid, 20 yards apart",
      "Sendariel's tank: stay below, hold every Treant",
      "Mave's tank: first kick on Tranquility",
      "Baelin's tank: save cooldowns for bear form",
    },
    healer = {
      "Two healers stay with Sendariel's tank",
      "Insect Swarm: cure the poison at once",
      "Moonfire: dispel Starsong's tank at once",
      "Starsurge: shield and heal Starsong's tank",
    },
    melee = {
      "Hit the skull",
      "Tranquility: kick every one, in order",
      "Baelin stunned: hit him, he takes extra damage",
    },
    ranged = {
      "Stand up the ramp, 20 yards from Starsong",
      "Hunters: remove Tiger's Fury from Baelin",
      "One or two stay below and slow the Treants",
    },
  },
  {
    id = "nythus-the-dreambound",
    name = "Nythus the Dreambound",
    everyone = {
      "Brambles: everyone breaks them at once",
      "You are trapped: hit your own bramble",
      "Stay in one pile at the platform's edge",
      "Dreamless Waking: use every cooldown",
    },
    tank = {
      "Holding him: stand alone, 25 yards south",
      "Breath of Decay: other tank taunts, trade places",
      "Unstable Dream: taunt again after the knockback",
      "Partner trapped: stand beside them, then taunt",
    },
    healer = {
      "Raid heals all fight, pace your mana",
      "Brambles: heal the trapped players at once",
      "Unstable Dream: use your biggest heals",
    },
    melee = {
      "Stay in the pile, never on the south side",
      "Brambles first, boss second",
    },
    ranged = {
      "1 or 2 hunters: far out, 13 yards from everyone",
      "All others: in the pile, 20 yards from him",
      "Free the far hunter and the tank first",
    },
  },
  {
    id = "the-wild-king",
    name = "The Wild King",
    everyone = {
      "Wild Spirit: kill it the moment it shows",
      "Spirit on you: walk it behind him, keep moving",
      "Savage Slam: run 15 yards from where he lands",
      "Lizard and Wild Form: 10 yards from main tank",
    },
    tank = {
      "Hold him on the blue sun, face him away",
      "Dire Laceration: other tank taunts, trade places",
      "Savage Slam: main tank stays put, he comes back",
      "Green pool reaches him: step him off it",
    },
    healer = {
      "Spider: within 10 yards. Lizard: 22 yards out",
      "Malignancy: cure it at once",
      "Dreadful Screech: dispel it",
      "Dreamfall from 85%: save mana for Wild Form",
    },
    melee = {
      "Stand at his back",
      "Spider: within 10 yards, break the cocoons",
      "Savage Slam: don't chase him",
      "Wild Form: stay off the green pools",
    },
    ranged = {
      "Stand 18 yards behind him, away from the edge",
      "Spider: within 10 yards, break the cocoons",
      "Lizard: 22 yards out, 5 yards apart",
      "Wild Form: stay off the green pools",
    },
  },
}
