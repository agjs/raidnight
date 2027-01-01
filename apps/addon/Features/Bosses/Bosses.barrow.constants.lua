-- What each role does on every boss of The Barrow Deeps.
-- How a line is written: see Bosses.types.lua.
local _, ns = ...
---@class FeaturesBosses
---@field BARROW RaidNightBossGuide[]
local Bosses = ns.module("Features.Bosses")

Bosses.BARROW = {
  {
    id = "chillhowl",
    name = "Chillhowl",
    everyone = {
      "Frigid Squall: run past 20 yards",
      "Stay 5 yards apart all fight",
      "He turns to you: sidestep the snowball",
    },
    tank = {
      "Start at a wall, face him away from the raid",
      "After each smash: move him 30 yards to clean snow",
      "After each smash: other tank taunts",
    },
    healer = {
      "Frigid Squall: use big cooldowns",
      "Then heal the two stalagmite targets",
      "Watch the tank as stacks climb",
    },
    melee = {
      "Stand in a half circle behind him",
      "Go back in only once he is off the ice",
    },
    ranged = {
      "Stand behind the melee, 20 yards out or more",
      "Running from Squall: use instant spells",
    },
  },
  {
    id = "elder-tangleclaw",
    name = "Elder Tangleclaw",
    everyone = {
      "Kill totems in order: Fire, Water, Wind, Earth",
      "Player in a bubble: break it at once",
      "30%: all four totems return, use cooldowns",
    },
    tank = {
      "Hold him outside his hut, your back to the hut",
      "Rumblers: hold them, don't kill them",
      "Save your biggest cooldown for 30%",
    },
    healer = {
      "Stay 5 yards apart",
      "Fire totem up: heal the whole raid",
      "Wind totem up: heal the tank",
    },
    melee = {
      "Stay behind him, switch to each totem",
      "Totems: direct hits only, no AoE or DoTs",
      "Tank in a bubble: break that one first",
    },
    ranged = {
      "Spread 5 yards apart behind the melee",
      "Totems: direct hits only, no AoE or DoTs",
      "Break bubbles the melee can't reach, healers first",
    },
  },
  {
    id = "khalith-the-dreadspinner",
    name = "Khalith the Dreadspinner",
    everyone = {
      "Kill both spiders within 10 seconds",
      "Khalith chases you: run loops around Arrax",
      "Player in a cocoon: break it at once",
    },
    tank = {
      "Hold Arrax in the middle, Khalith can't be tanked",
      "Dreadful Pierce: use a defensive",
      "Khalith chases you: walk Arrax slowly away",
    },
    healer = {
      "Ruinous Blight: everyone full before, cleanse after",
      "One healer stays on the tank",
      "Dreadful Pierce: shield the tank first",
    },
    melee = {
      "Hit Arrax, and Khalith when it runs past",
      "One of you keeps Khalith slowed all fight",
      "Every 21 seconds: get 10 yards from Khalith",
    },
    ranged = {
      "Group up 25 to 35 yards from Arrax",
      "Stay off the webs at the edge",
      "From half health: hit the healthier spider",
    },
  },
  {
    id = "well-of-sorrow",
    name = "Well of Sorrow",
    everyone = {
      "Never leave melee range empty, it kills the raid",
      "Power Overwhelming: stay 8 yards from everyone",
      "At 18 stacks: clear them in a green puddle",
    },
    tank = {
      "Stay in melee range all fight",
      "Stand at the pool's edge, on the ranged side",
      "Grab all 3 Tears, each dies on its own marker",
    },
    healer = {
      "Merciless Flood: everyone full before each one",
      "Call names for the puddles, one at a time",
      "Keep Frost resistance up",
    },
    melee = {
      "Spread out around the pool",
      "Tears: kill the skull first",
      "From 30%: keep your stacks if healers can cope",
    },
    ranged = {
      "Stay 5 yards apart, 20 to 35 yards out",
      "Tears: kill the skull first",
      "From 30%: keep your stacks if healers can cope",
    },
  },
  {
    id = "amethrax",
    name = "Amethrax",
    everyone = {
      "Clear his whole cave before the pull",
      "Only the tank stands in front of him",
      "Big crystal: move on along the wall, never back",
    },
    tank = {
      "Your back to the outer wall, he faces the wall",
      "Crystal Breaker: other tank taunts at once",
      "Big crystal: walk him along the wall, past it",
    },
    healer = {
      "Geode Pulse: everyone full before each one",
      "Crystal Breaker: tank full and shielded first",
      "Stand 25 to 30 yards behind him",
    },
    melee = {
      "Stand straight behind him",
      "Crystal Breaker: stop until the new tank has him",
    },
    ranged = {
      "Stand 25 to 40 yards behind him",
      "Stay away from small crystals on the floor",
      "Crystal Breaker: stop until the new tank has him",
    },
  },
  {
    id = "dellynar-songwood",
    name = "Del'lynar Songwood",
    everyone = {
      "Pull: only tanks go in until the images jump",
      "Arcane Images: stay 8 yards away",
      "Arcane Orb: 3 players block every one",
      "He teleports: run to the far side, avoid pools",
    },
    tank = {
      "Orb on you: run out through your group",
      "Tank 1 runs through melee, tank 2 through ranged",
      "Orb lands: other tank taunts at once",
      "Images land: walk him 8 yards away",
    },
    healer = {
      "Stand with the ranged",
      "Every Orb: heal everyone to full after it",
    },
    melee = {
      "First tank's Orb: 3 of you block it",
      "You blocked an Orb: stay out of the next one",
    },
    ranged = {
      "Second tank's Orb: 3 of you block it",
      "You blocked an Orb: stay out of the next one",
      "He leaves at 9%: use cooldowns early",
    },
  },
  {
    id = "ravus-and-darlissa",
    name = "Ravus and Darlissa",
    everyone = {
      "Charmed player: slow and hit them until free",
      "Out With a Bang: run to the wall, then step out",
      "Never stand in a pool, they stay all fight",
    },
    tank = {
      "Ravus to the left platform, Darlissa to the right",
      "Keep them 40 yards apart from the pull",
      "Charmed player coming: walk your boss away",
    },
    healer = {
      "Stand between them, just over 30 yards from both",
      "Out With a Bang: use the wall by the door",
      "Tanks full at 0:25, then every 40 seconds",
    },
    melee = {
      "Stay behind your group's boss",
      "Out With a Bang: far wall, next to the last pool",
    },
    ranged = {
      "Stay within 30 yards of your group's boss",
      "Out With a Bang: far wall, next to the last pool",
      "Charm bait: stay 40 yards from the other boss",
    },
  },
  {
    id = "sonya-darkhallow",
    name = "Sonya Darkhallow",
    everyone = {
      "Dark at 75, 50 and 25%: stack on the tank",
      "Shadow Barrage: all step 10 yards away together",
      "Beam on you: run it away from everyone",
      "Avatar appears: kill it first, fast",
    },
    tank = {
      "Fight at the outer wall, your back to it",
      "Shadow Strike: other tank taunts at once",
      "Dark: stand on the next raid marker",
      "Avatar: off-tank holds it next to Sonya",
    },
    healer = {
      "Everyone full before 75, 50 and 25%",
      "Save cooldowns for the dark and the Avatar",
      "Outside the dark: stay 10 yards apart",
    },
    melee = {
      "Stand beside her, never between her and the wall",
      "Save damage cooldowns for the Avatar",
      "Avatar dead: hit Sonya, she takes extra damage",
    },
    ranged = {
      "Outside the dark: stay 10 yards apart",
      "Save damage cooldowns for the Avatar",
      "Avatar dead: hit Sonya, she takes extra damage",
    },
  },
  {
    id = "umbrinoth",
    name = "Umbrinoth",
    everyone = {
      "Infernal Slash: 5 or more share it in front",
      "Phase Explosion: get 10 yards from that imp",
      "Mark of Doom: 5 yards from all, get decursed",
      "Mark of Chaos: go to his side, get dispelled",
    },
    tank = {
      "Face him away, turn him to the raid for each Slash",
      "Step out of the green fire under you",
      "Infernals: drag him away from them",
      "Never tank the Felguard",
    },
    healer = {
      "Rain of Chaos: cooldowns here, every 30 seconds",
      "Mark of Doom: decurse once they are 5 yards out",
      "Mark of Chaos: dispel once they are at his side",
      "15%: everyone full before Cave In",
    },
    melee = {
      "Stand behind him, step in for every Slash",
      "60%: stun the Felguard once it chases the kiter",
      "40%: stun all 4 Felhunters when they link",
      "He dies: run 15 yards, his body explodes",
    },
    ranged = {
      "Stay grouped behind him, share every Slash",
      "80%: stay far from the imps",
      "60% and 20%: one of you kites the Felguard",
      "From 20%: ignore the imps, kill him",
    },
  },
}
