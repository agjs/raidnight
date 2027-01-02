-- What each role does on every boss of Hyjal Summit up to Sylvestris Dusksong. The rest: Bosses.hyjalEnd.constants.lua.
-- How a line is written: see Bosses.types.lua.
local _, ns = ...
---@class FeaturesBosses
---@field HYJAL RaidNightBossGuide[]
local Bosses = ns.module("Features.Bosses")

Bosses.HYJAL = {
  {
    id = "bandalar",
    name = "Bandalar",
    everyone = {
      "Heaven's Wrath: run 10 yards from everyone",
      "Never stand in front of him",
      "Treant on you: take it to the melee",
    },
    tank = {
      "Main tank: east edge, his back to the raid",
      "Off-tank: drag every Treant onto the melee",
      "Heaven's Wrath on you: step back, don't turn him",
    },
    healer = {
      "Tanks first, then the melee",
      "Roots: dispel those who also have Heaven's Wrath",
    },
    melee = {
      "Stand at his back, cleave the Treants there",
      "Low health: stop hitting, his thorns hurt you",
    },
    ranged = {
      "Stack behind him, or stay 10 yards apart",
      "Treants: AoE them once they are on the melee",
    },
  },
  {
    id = "old-gloomlurker",
    name = "Old Gloomlurker",
    everyone = {
      "Horror appears: run to it, kill it in 20 seconds",
      "Stay close to him, the fog hides you past 23 yards",
      "Don't hit the Foglurker",
    },
    tank = {
      "Main tank: tree at your back, face him away",
      "Horror near him: walk him 30 yards from it",
      "Off-tank: hold the Foglurker, be ready to taunt",
      "Stay in the water or he resets",
    },
    healer = {
      "Horror: two stay on the tanks, the rest go",
      "Horror alive: heal hardest now",
      "Gruesome Wail: heal everyone to full after it",
    },
    melee = {
      "Stack close behind him",
      "Pull: give the tank a few seconds",
      "Horror dead: come straight back",
    },
    ranged = {
      "Stack close behind him",
      "Hunters: Track Elementals shows the Horror",
      "Call the marker it stands at",
    },
  },
  {
    id = "gharalis-the-abyssal",
    name = "Gharalis the Abyssal",
    everyone = {
      "Boiling Scream: be out of the water",
      "Reeking Miasma: wash it off once bubbling stops",
      "Acid on the floor: step out at once",
      "Kathris rises: burn her to 40%",
    },
    tank = {
      "Hold him at the water's edge",
      "Vicious Bite: other tank taunts",
      "Below 10%: walk him to the middle",
      "Kathris rises: grab her at once",
    },
    healer = {
      "Boiling Scream: a cooldown for each one",
      "One healer stays on the tank",
      "Kathris near 40%: everyone full, she stuns all",
    },
    melee = {
      "Spread out along his sides",
      "Save cooldowns and potions for Kathris",
    },
    ranged = {
      "Before the pull: 3 of you place pearls together",
      "Spread out a little away from the water",
      "Save cooldowns and potions for Kathris",
    },
  },
  {
    id = "kathris-the-haunted",
    name = "Kathris the Haunted",
    everyone = {
      "30, 20 and 10%: kill souls before they reach her",
      "Soul Rip: run out over the stone ring, 8 yards apart",
      "Then get out of your purple puddle",
      "Stay away from the tank",
    },
    tank = {
      "One tank, at the stone ring, nobody near you",
      "After the 30 and 20% souls: take her to clean floor",
      "After the 10% souls: keep her in the middle",
      "Keep Fear Ward or Berserker Rage ready",
    },
    healer = {
      "Haunt: a cooldown for each, save one for 10%",
      "Soul Rip: heal those players at once",
      "Druids: remove Tortured Mind at once",
    },
    melee = {
      "Shriek: kick every one, take turns",
      "She channels: step back, she fears up close",
      "Souls: stun and cleave them",
    },
    ranged = {
      "Spread along the stone ring",
      "Mages: remove Tortured Mind at once",
      "Souls: AoE them on the way in",
    },
  },
  {
    id = "ancient-of-decay",
    name = "Ancient of Decay",
    everyone = {
      "Mycosis: walk out behind him, get dispelled there",
      "Putrefaction: walk clockwise until mushrooms burst",
      "Never step on a floor patch",
    },
    tank = {
      "Hold him at the edge, his back to the raid",
      "Rotting Breath: other tank taunts",
      "Putrefaction ends: pull him clockwise",
      "Mycosis on you: swap first, then walk out",
    },
    healer = {
      "Mycosis: dispel only once they are out behind him",
      "No cleansing totem, no Abolish Disease",
      "Late: heal the most Spore-Scarred first",
    },
    melee = {
      "Stand at his back, never in front",
      "Mycosis: leave on the side he moves away from",
    },
    ranged = {
      "One loose group behind the melee",
      "Mycosis: leave on the side he moves away from",
    },
  },
  {
    id = "time-lost-battalion",
    name = "Time-Lost Battalion",
    everyone = {
      "Boulder Toss: step out of the line he faces",
      "Arcane Bloom: 10 yards from all, get dispelled",
      "Stay out of green fire and purple pools",
    },
    tank = {
      "Free tank: grab each new commander and the adds",
      "Chaos Brand: other tank taunts, you carry fire out",
      "Phasic Rend: swap at 1 stack",
      "Demon form ends: taunt Vaelorian at once",
    },
    healer = {
      "Fel Kindling: dispel at once",
      "Arcane Bloom: dispel, then again when it jumps",
      "Everyone full before Avalanche Wave and Rend",
      "Demon form: use cooldowns",
    },
    melee = {
      "Stand at the commander's back, cleave adds",
      "Demon form: fan out as wide as you can",
      "Basaltus: never stand in front",
    },
    ranged = {
      "20 to 30 yards out, 10 yards apart",
      "Archers die first",
      "Prismatic Aegis: break the shield fast",
      "Mages: remove Curse of the Mountain",
    },
  },
  {
    id = "sylvestris-dusksong",
    name = "Sylvestris Dusksong",
    everyone = {
      "Rain of Arrows: step out at once, stay out",
      "One of them glows: hit the other one",
      "Ruination: decurse within 15 seconds or they die",
    },
    tank = {
      "Charged Shot: other tank taunts as it lands",
      "80%: one of you takes the bird, face it away",
      "From 60%: one tank each, run after every leap",
      "After every leap: taunt her back",
    },
    healer = {
      "Stay 10 yards apart",
      "Charged Shot: tank full before it lands",
      "Save cooldowns for below 60%",
    },
    melee = {
      "Stay in one pack at her back",
      "After a leap: wait for the tanks, then get behind",
    },
    ranged = {
      "Stay 10 yards apart, 25 yards behind her",
      "From 60%: never within 10 yards of the bird",
      "Mages: remove Ruination",
    },
  },
}
