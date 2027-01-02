-- What each fight of Hyjal Summit and Onyxia's Lair is about, and where raids fail at it.
-- How an entry is written: see Bosses.types.lua.
local _, ns = ...
---@class FeaturesBosses
---@field ABOUT_HYJAL table<string, RaidNightBossStory>
local Bosses = ns.module("Features.Bosses")

Bosses.ABOUT_HYJAL = {
  ["bandalar"] = {
    about = {
      "A friendly start that repeats every minute: Treants, then roots, then Heaven's Wrath. The off-tank drags",
      "the Treants onto the melee, who cut them down beside him. His thorns hurt the melee with every swing, so",
      "they need healing as much as the tanks do. When Heaven's Wrath marks you, run 10 yards out and come back",
      "once it has gone off.",
    },
    fails = {
      "Hardly anyone wipes here. The players who die are nearly all hit by Heaven's Wrath, because someone",
      "didn't run out with it.",
    },
  },
  ["old-gloomlurker"] = {
    about = {
      "A hunt in the fog. The raid stacks close behind him, because the fog hides everyone further out. Every 45",
      "seconds he calls a Horror somewhere out there, and as long as it lives it drains the whole raid. Everyone",
      "but the tanks and two healers runs to it, kills it within 20 seconds and comes straight back.",
    },
    fails = {
      "The Horror isn't found fast enough, or he stands close to it and heals it. Some pulls also end because he",
      "is dragged away and resets.",
    },
  },
  ["gharalis-the-abyssal"] = {
    about = {
      "A healing fight with a second boss inside. Boiling Scream hits everyone and leaves them bleeding, so",
      "every one gets a healing cooldown, and nobody stands in the water when it lands. Below 10% the tank walks",
      "him to the middle. When he falls, the ghost of Kathris rises for about 30 seconds. Everyone burns her,",
      "and at about 40% she flees: that is the kill. Most raids need two goes at her.",
    },
    fails = {
      "A Boiling Scream without enough healing. Most other deaths can be avoided: acid on the floor, boiling",
      "water, and a Reeking Miasma that wasn't washed off.",
    },
  },
  ["kathris-the-haunted"] = {
    about = {
      "It is all about the souls. At 30, 20 and 10% she rips them out of 5, then 8, then 10 players, and they",
      "move to her. Stun them and kill them on the way, because each one that arrives hurts the whole raid.",
      "Between the waves one tank holds her at the stone ring, every Shriek gets kicked, and every Haunt gets a",
      "healing cooldown. She starts at 40% health, so it goes fast.",
    },
    fails = {
      "Souls reach her. Nothing else here kills nearly as many players, and it mostly happens in the last wave,",
      "when she is almost dead.",
    },
  },
  ["ancient-of-decay"] = {
    about = {
      "A slow walk around the edge of the clearing. Players with Mycosis go out behind him before they are",
      "dispelled, because every dispel spoils a patch of floor for 5 minutes. About every 50 seconds",
      "Putrefaction grows mushrooms, and the whole raid walks clockwise until they have burst. Then the tank",
      "pulls him after you to clean ground. The tanks swap on every Rotting Breath.",
    },
    fails = {
      "Dispels in the middle of the raid: the floor fills up and there is no room left to stand. Some pulls also",
      "end because he is dragged too far and resets.",
    },
  },
  ["time-lost-battalion"] = {
    about = {
      "Three commanders, one after the other. Each fights to about half health and hands over to the next, and",
      "at the end they come back in turn to finish it. A free tank takes each new one at once. The raid stands",
      "loosely spread, kills the archers first and steps out of the line when Basaltus throws his boulder. The",
      "healers dispel Fel Kindling and Arcane Bloom right away.",
    },
    fails = {
      "A messy hand-over, and a new commander runs loose in the raid. Or players stand in a line behind each",
      "other when the boulder comes.",
    },
  },
  ["sylvestris-dusksong"] = {
    about = {
      "An archer and her bird, who share their health. You bring her to 80%, then the bird to 60%, then she",
      "rides it and you fight both. Stay 10 yards apart all fight, because her arrows jump from player to",
      "player. Leave Rain of Arrows at once, and remove Ruination within 15 seconds or it kills. Save healing",
      "cooldowns for the last part, where the tanks taunt her back after every leap.",
    },
    fails = {
      "Players stay in the Rain of Arrows, or nobody removes a Ruination. And from 60% on, she shoots whoever",
      "she likes until a tank has her back.",
    },
  },
  ["anara-chillwind"] = {
    about = {
      "A fight that goes in a circle. The raid stands outside the stone ring and walks clockwise with her, so",
      "the stars and black holes stay behind. Marked players go to the outer edge before the dispel. A tank with",
      "Fire goes into the ring, 20 yards from everyone. Then she jumps to the middle for Lunar Cascade, the",
      "biggest damage of the fight. After that comes a second half with shadow, and it starts over.",
    },
    fails = {
      "Starfall. When the raid doesn't move at once and together, several players die. Next comes a Lunar",
      "Cascade on a raid that isn't at full health.",
    },
  },
  ["elder-minderel"] = {
    about = {
      "You win this one by healing a bear. Minderel takes almost no damage until the friendly bear Ala'ro is at",
      "full health. First, two tanks hold the Huntresses apart, the raid kills them, and hunters kite the bears",
      "that attack you. The healers keep Ala'ro just under full until both Huntresses are dead. Then Minderel",
      "joins in: burn him each time he is frozen, swap tanks on Faerie Fire and heal through Moonfire.",
    },
    fails = {
      "Loose bears and Sentinels kill the most players. And many wipes start with Lunar Rage, when someone is",
      "within 12 yards of that Huntress.",
    },
  },
  ["tracker-stillwind"] = {
    about = {
      "He switches between fire and frost every 46 seconds. Serrated Barb makes five players bleed at a time,",
      "and that is a third of all the damage. In the frost half he puts traps under players: step off yours",
      "within 3 seconds. One trap is set off on purpose, because when Howling Wind blows, everyone stands on its",
      "ice so they aren't thrown off the plateau. At 15% he enrages, and you finish him.",
    },
    fails = {
      "Healing falls behind on the bleeding players, often with a third of his health left. Or the tanks don't",
      "swap on Pierce Armor.",
    },
  },
  ["council-of-thorns"] = {
    about = {
      "Four druids share their health, so damage on any of them counts. The work is keeping them apart. One tank",
      "stays below with Sendariel, all the Treants and two healers. The raid fights the other three up the ramp,",
      "each on a tank of its own. From then on it is about attention: kick every Tranquility, cure every Insect",
      "Swarm, and walk out of every Hurricane.",
    },
    fails = {
      "Sendariel's side. More wipes start with him and his Treants than with any spell, because that tank gets",
      "too little healing or a Treant runs loose.",
    },
  },
  ["nythus-the-dreambound"] = {
    about = {
      "He never moves, so the fight is about where you stand. One tank holds him alone in the south, everyone",
      "else is in one pile at the edge, and a hunter or two stand far out to draw his lightning. The raid takes",
      "damage all the time. Every 50 seconds brambles wrap five players, and everyone breaks them free. In",
      "Dreamless Waking he takes double damage for 10 seconds: use everything. He gives up at about 10%.",
    },
    fails = {
      "The brambles aren't broken in time and crush the players inside. Nothing else here starts as many wipes",
      "or kills as many players.",
    },
  },
  ["the-wild-king"] = {
    about = {
      "A long healing fight against a boss who keeps changing shape. From 85% Dreamfall hurts everyone all the",
      "time. From about 65% a Wild Spirit shows up every 8 seconds, drifts to a player and explodes, so the",
      "ranged kill each one on sight. Every 40 seconds he takes a beast form, and each has its own place to",
      "stand: close for Spider, spread out for Lizard. At 44% comes Wild Form, with a bit of them all.",
    },
    fails = {
      "Players stand too close to the main tank in Lizard and Wild Form, and his lightning jumps to them. After",
      "that, it is spirits that nobody kills.",
    },
  },
  ["onyxia"] = {
    about = {
      "Three parts. On the ground the tank holds her at the far wall and the raid stands at her side, never at",
      "her head or tail. At 65% she takes off: the tanks gather the whelps, the raid kills the guards, and",
      "everyone stays 8 yards apart and out of the line of her Deep Breath. At 40% she lands. Everything from",
      "the start is back, and now she fears you and fire comes out of the cracks in the floor.",
    },
    fails = {
      "Deep Breath kills almost anyone it touches. And when she lands, players attack before the tank has her,",
      "and she turns on the raid.",
    },
  },
}
