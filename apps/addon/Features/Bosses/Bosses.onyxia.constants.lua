-- What each role does on every boss of Onyxia's Lair.
-- How a line is written: see Bosses.types.lua.
local _, ns = ...
---@class FeaturesBosses
---@field ONYXIA RaidNightBossGuide[]
local Bosses = ns.module("Features.Bosses")

Bosses.ONYXIA = {
  {
    id = "onyxia",
    name = "Onyxia",
    everyone = {
      "Never stand at her head or her tail",
      "Deep Breath: get out of the line she will fly",
      "Blast Nova: run 12 yards from that guard",
      "From 40%: stay off the cracks in the floor",
    },
    tank = {
      "Your back to the far wall, her head to you",
      "Second tank: stay second on threat",
      "In the air: gather whelps, hold guards apart",
      "She lands: take her back to the same wall",
    },
    healer = {
      "Fireballs: stay 8 yards apart",
      "From 40%: Fear Ward on the tank",
      "From 40%: Tremor Totems in the close groups",
    },
    melee = {
      "Stand at her side",
      "Pull and landing: wait for the tank's threat",
      "In the air: kill the guards",
    },
    ranged = {
      "Stand further out, on the melee's side",
      "In the air: keep hitting her, 8 yards apart",
      "She lands: stop until the tank has her",
    },
  },
}
