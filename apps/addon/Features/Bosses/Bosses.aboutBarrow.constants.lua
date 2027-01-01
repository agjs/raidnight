-- What each fight of The Barrow Deeps is about, and where raids fail at it.
-- How an entry is written: see Bosses.types.lua.
local _, ns = ...
---@class FeaturesBosses
---@field ABOUT_BARROW table<string, RaidNightBossStory>
local Bosses = ns.module("Features.Bosses")

Bosses.ABOUT_BARROW = {
  ["chillhowl"] = {
    about = {
      "It is all about one long cast. About every 50 seconds Frigid Squall pulls the whole raid in for 10",
      "seconds while a blizzard hits everyone. You run away from him the whole time, and the healers keep",
      "everyone up with their big cooldowns while they run. When the pull ends he smashes everything within 20",
      "yards and leaves ice on the floor. The tank walks him to clean snow, and it starts over.",
    },
    fails = {
      "Someone is still within 20 yards when the pull ends, or the tank leaves him on the ice. Closer together",
      "than 5 yards, one stalagmite hits two of you.",
    },
  },
  ["elder-tangleclaw"] = {
    about = {
      "This is a totem fight. One tank holds him outside his hut while everyone else kills the totems he drops,",
      "two at a time: Fire first, then Water, Wind and Earth. A player trapped in a bubble has to be broken out",
      "at once. At 30% health all four totems stand at the same time. That stretch is the real fight, so go into",
      "it with every cooldown ready.",
    },
    fails = {
      "After 30%, when all four totems are up. The Fire totem burns the raid down while people are still on",
      "other targets, and the Rumblers finish the rest.",
    },
  },
  ["khalith-the-dreadspinner"] = {
    about = {
      "Two spiders that have to die together. A tank holds Arrax in the middle. Khalith can't be tanked: it",
      "picks a player and runs at them for 20 seconds, so that player runs loops around Arrax and the melee hit",
      "both. All the while Ruinous Blight poisons everyone, and that is most of the damage you take. Keep their",
      "health even and kill both within 10 seconds.",
    },
    fails = {
      "One spider dies too early and the other one enrages. Or a Ruinous Blight lands on a raid that isn't at",
      "full health, and nobody cleanses it.",
    },
  },
  ["well-of-sorrow"] = {
    about = {
      "It never moves, and you have 5 minutes before it enrages. You collect stacks of Power Overwhelming: your",
      "spells are free and faster, but it hurts you and everyone within 8 yards. So you carry it away from the",
      "others and clear it at about 18 stacks, in the green puddle a dead Tear leaves. In between, the tanks",
      "grab the Tears and the healers fill everyone up for each Merciless Flood.",
    },
    fails = {
      "Nobody is in melee range. Then it hits the whole raid several times a second, and that has killed more",
      "players here than anything else.",
    },
  },
  ["amethrax"] = {
    about = {
      "A tank fight that repeats every minute. Geode Pulse hits the whole raid twice, then he punches his tank",
      "with Crystal Breaker two or three times. Each punch wipes that tank's threat, so the other tank taunts at",
      "once, every time. He also leaves big crystals that never go away. You walk him along the outer wall, and",
      "he has to die before you run out of clean wall.",
    },
    fails = {
      "The taunt after Crystal Breaker comes late and he turns on the raid. Or you pull him before his cave is",
      "clear, and a giant joins the fight.",
    },
  },
  ["dellynar-songwood"] = {
    about = {
      "The fight is about Arcane Orb. He throws two at his tank every minute, and each one bursts on the whole",
      "raid unless three players stand in its way and weaken it. Blockers take turns and the tanks swap after",
      "each Orb, because whoever it touched takes far more from the next one. Then he teleports and sends a wall",
      "of blasts across the room, and everyone runs to the far side. He leaves at 9% health: that is the kill.",
    },
    fails = {
      "Too few players block an Orb, or the same ones block twice in a row. Most wipes start there. The wall",
      "after his teleport kills the next most.",
    },
  },
  ["ravus-and-darlissa"] = {
    about = {
      "Two demons who share their health and die together. Each has its own tank and its own half of the raid,",
      "40 yards apart, because close together both go wild. Every 40 seconds each of them charms a player, who",
      "then walks home to that demon. You slow that player and hit them until they are free. The healers carry",
      "the raid through steady damage, and marked players leave their puddles along the wall.",
    },
    fails = {
      "A charmed player reaches the demon and dies. More than half of all wipes start that way, so breaking a",
      "charm always comes before damage.",
    },
  },
  ["sonya-darkhallow"] = {
    about = {
      "Three blackouts, then a race. The tanks swap on every Shadow Strike. At 75, 50 and 25% the room goes dark",
      "for 22 seconds: everyone stacks on the tank, and the whole raid steps away together each time she casts",
      "Shadow Barrage. After the third one she calls her Avatar, and she takes almost no damage until it is",
      "dead. Kill it fast, then finish her from about 20%.",
    },
    fails = {
      "At the very end. The Avatar lives too long, and its spirits kill the raid. Before that, it is players who",
      "step out of a Shadow Barrage too late or alone.",
    },
  },
  ["umbrinoth"] = {
    about = {
      "A race that lasts eight and a half minutes, then he goes berserk. Rain of Chaos burns the whole raid",
      "every 30 seconds. Every 20 seconds the tank turns him to the raid, so that five or more share an Infernal",
      "Slash. Players with a mark step out to get rid of it. At 80, 60 and 40% he calls demons: imps, a",
      "Felguard, then Felhunters. At 20% they all come at once, and you put everything into him.",
    },
    fails = {
      "The imps at 80%. One explodes inside the group, and the first deaths follow. Half of all wipes end before",
      "he is under 60%.",
    },
  },
}
