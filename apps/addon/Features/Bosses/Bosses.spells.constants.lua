-- The abilities that the strategies speak of, by boss: the game's spell, and the words that stand for it there.
-- How an entry is written: see Bosses.types.lua. The ids are of the WoW Forever client.
local _, ns = ...
---@class FeaturesBosses
---@field SPELLS table<string, RaidNightBossSpell[]>
local Bosses = ns.module("Features.Bosses")

Bosses.SPELLS = {
  ["chillhowl"] = {
    { id = 1302882, name = "Frigid Squall", words = { "Squall" } },
    { id = 1304936, name = "Furious Smash", words = { "smash" } },
    { id = 1302987, name = "Stalagmite Upheaval", words = { "stalagmite" } },
    { id = 1302766, name = "Snowlder Toss", words = { "snowball" } },
  },
  ["elder-tangleclaw"] = {
    { id = 1301177, name = "Crushing Waters", words = { "bubble", "bubbles" } },
    { id = 1299020, name = "Call of the Earth", words = { "Rumblers" } },
    { id = 1298920, name = "Flame Nova", words = { "Fire totem" } },
    { id = 1299004, name = "Furious Assault", words = { "Wind totem" } },
  },
  ["khalith-the-dreadspinner"] = {
    { id = 1308207, name = "Fixate", words = { "chases you" }, note = "Khalith runs at one player for 20 seconds." },
    { id = 1308194, name = "Coiled Gallows", words = { "cocoon" } },
    { id = 1292327, name = "Dreadful Pierce" },
    { id = 1292328, name = "Ruinous Blight" },
    { id = 1310530, name = "Binding Webs", words = { "webs" } },
  },
  ["well-of-sorrow"] = {
    { id = 1293537, name = "Power Overwhelming" },
    { id = 1293569, name = "Merciless Flood" },
  },
  ["amethrax"] = {
    { id = 1305867, name = "Geode Pulse" },
    { id = 1322304, name = "Crystal Breaker" },
    { id = 1306262, name = "Unstable Amethyst", words = { "Big crystal" } },
  },
  ["dellynar-songwood"] = {
    { id = 1295764, name = "Arcane Orb", words = { "Orb" } },
    { id = 1295641, name = "Arcane Cascade", words = { "Arcane Images", "Images", "images" } },
  },
  ["ravus-and-darlissa"] = {
    { id = 1292375, name = "Primal Attraction", words = { "Charmed", "Charm", "charms", "charmed", "charm" } },
    { id = 1292397, name = "Out With a Bang" },
    { id = 1292412, name = "Wicked Discharge", words = { "pool" } },
  },
  ["sonya-darkhallow"] = {
    { id = 1292989, name = "Enveloping Shadows", words = { "Dark", "dark" } },
    { id = 1305053, name = "Shadow Barrage" },
    {
      id = 1310753,
      name = "Mark of the Raven",
      words = { "Beam" },
      note = "A statue marks a player. 3 seconds later its beam chases them for 10 seconds and hits all it touches.",
    },
    {
      id = 1285610,
      name = "Avatar of Vengeance",
      words = { "Avatar" },
      note = "A copy of Sonya. She takes almost no damage until it is dead.",
    },
    { id = 1292387, name = "Shadow Strike" },
  },
  ["umbrinoth"] = {
    { id = 1295687, name = "Infernal Slash", words = { "Slash" } },
    { id = 1296425, name = "Phase Explosion" },
    { id = 1295704, name = "Mark of Doom" },
    { id = 1295767, name = "Mark of Chaos" },
    { id = 1295719, name = "Rain of Chaos" },
    { id = 1295874, name = "Hellfire", words = { "Infernals" } },
    { id = 1295983, name = "Cave In" },
  },
  ["bandalar"] = {
    { id = 1250387, name = "Heaven's Wrath" },
    {
      id = 1250316,
      name = "Force of Nature",
      words = { "Treant", "Treants" },
      note = "About 7 Treants sprout all over the place, one each second. Each wakes up 5 seconds later.",
    },
    { id = 1250381, name = "Entangling Roots", words = { "Roots" }, note = "Roots the player in place." },
    { id = 1330887, name = "Thorns Aura", words = { "thorns" } },
  },
  ["old-gloomlurker"] = {
    { id = 1315307, name = "Beseech the Mists", words = { "Horror" } },
    { id = 1271848, name = "Gruesome Wail" },
  },
  ["gharalis-the-abyssal"] = {
    { id = 1263086, name = "Boiling Scream" },
    { id = 1298627, name = "Reeking Miasma" },
    { id = 1263733, name = "Rotting Spit", words = { "Acid" } },
    { id = 1263129, name = "Vicious Bite" },
    { id = 1287735, name = "Piercing Wail", words = { "stuns all" } },
  },
  ["kathris-the-haunted"] = {
    { id = 1269555, name = "Soul Rip" },
    { id = 1269872, name = "Haunt" },
    { id = 1289435, name = "Tortured Mind", note = "A curse: druids and mages can remove it." },
    { id = 1269546, name = "Shriek" },
    { id = 1294620, name = "Aura of Fear", words = { "fears" } },
  },
  ["ancient-of-decay"] = {
    { id = 1258971, name = "Mycosis", note = "A disease. Dispelling it leaves a patch on the floor for 5 minutes." },
    {
      id = 1258973,
      name = "Putrefaction",
      note = "Mushrooms grow around the players and burst. Keep moving until all have gone off.",
    },
    { id = 1258572, name = "Rotting Breath", note = "Cuts the healing the tank takes by 25% for 30 seconds." },
    { id = 1258753, name = "Spore-Scarred", note = "Stays on a player and builds up through the fight." },
  },
  ["time-lost-battalion"] = {
    { id = 1291088, name = "Boulder Toss" },
    {
      id = 1313330,
      name = "Arcane Bloom",
      note = "Bursts after 5 seconds and leaves a pool. A dispel sends it on to another player.",
    },
    { id = 1290793, name = "Chaos Brand" },
    { id = 1291146, name = "Phasic Rend", words = { "Rend" } },
    { id = 1291019, name = "Metamorphosis", words = { "Demon form" } },
    { id = 1290729, name = "Fel Kindling" },
    { id = 1291107, name = "Avalanche Wave" },
    {
      id = 1291149,
      name = "Prismatic Aegis",
      note = "A shield. Until it breaks, a player and all within 6 yards of them are hit every 2 seconds.",
    },
    { id = 1313153, name = "Curse of the Mountain" },
  },
  ["sylvestris-dusksong"] = {
    { id = 1272606, name = "Rain of Arrows" },
    { id = 1272794, name = "Elune's Grace", words = { "glows" } },
    { id = 1272973, name = "Ruination" },
    { id = 1272771, name = "Charged Shot" },
    { id = 1272962, name = "Storm Leap", words = { "leap" } },
  },
  ["anara-chillwind"] = {
    { id = 1286114, name = "Starfall" },
    { id = 1271351, name = "Lunar Mark", words = { "Mark", "Marks" } },
    { id = 1293989, name = "Singularity" },
    { id = 1270650, name = "Lunar Fire", words = { "Fire" } },
    { id = 1288388, name = "Lunar Cascade" },
    { id = 1271632, name = "Astral Bulwark" },
  },
  ["elder-minderel"] = {
    { id = 1306794, name = "Lunar Rage" },
    { id = 1300821, name = "Lucent Beam" },
    { id = 1293889, name = "Crystallize", words = { "frozen" } },
    { id = 1288561, name = "Faerie Fire" },
    { id = 1331079, name = "Moonfire" },
    { id = 1288559, name = "Bloom" },
    { id = 1288558, name = "Enfeeble" },
    { id = 1289916, name = "Cyclone" },
  },
  ["tracker-stillwind"] = {
    { id = 1288850, name = "Freezing Arrow", words = { "Trap" } },
    { id = 1294353, name = "Freezing Trap", words = { "trap" } },
    {
      id = 1285990,
      name = "Howling Wind",
      words = { "wind", "Wind" },
      note = "A 3 second cast, then a hard push. Standing on the ice of a sprung trap makes the push weaker.",
    },
    { id = 1288961, name = "Multi-Shot" },
    { id = 1288908, name = "Pierce Armor" },
    { id = 1294273, name = "Chilling Blade", words = { "Chilling Blades" } },
    { id = 1287976, name = "Serrated Barb" },
  },
  ["council-of-thorns"] = {
    { id = 1289130, name = "Hurricane" },
    { id = 1289128, name = "Barkskin" },
    { id = 1281765, name = "Force of Nature", words = { "Treant", "Treants" } },
    { id = 1280634, name = "Tranquility" },
    { id = 1289133, name = "Mass Insect Swarm", words = { "Insect Swarm" } },
    { id = 1280468, name = "Moonfire" },
    { id = 1280472, name = "Starsurge" },
    { id = 1289238, name = "Tiger's Fury" },
  },
  ["nythus-the-dreambound"] = {
    {
      id = 1271000,
      name = "Crushing Brambles",
      words = { "Brambles", "brambles", "bramble", "trapped" },
      note = "Wraps five players. They are stunned for 3 seconds, then rooted and hurt until the brambles break.",
    },
    { id = 1270648, name = "Dreamless Waking" },
    { id = 1315237, name = "Breath of Decay" },
    { id = 1270643, name = "Unstable Dream" },
  },
  ["the-wild-king"] = {
    { id = 1269047, name = "Convoke the Spirits", words = { "Wild Spirit", "Spirit" } },
    { id = 1269877, name = "Savage Slam" },
    {
      id = 1268826,
      name = "Thunder Lizard Form",
      words = { "Lizard" },
      note = "One of his beast forms, for 30 seconds.",
    },
    { id = 1269150, name = "Wild Form" },
    { id = 1269603, name = "Dire Laceration" },
    { id = 1268815, name = "Spider Form", words = { "Spider" } },
    { id = 1269624, name = "Malignancy", note = "Hurts the player until a healer cures it." },
    { id = 1269585, name = "Dreadful Screech" },
    { id = 1269045, name = "Dreamfall" },
  },
  ["onyxia"] = {
    { id = 1298428, name = "Blast Nova" },
  },
}
