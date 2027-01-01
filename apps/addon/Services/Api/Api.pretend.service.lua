-- Test mode's stand-in for the game. While a pretend world is in place, the Api functions that read the group,
-- the loot window and the meter answer from that world, and the ones that would act on the game (chat, addon
-- messages, invites, group moves, master loot) only change the world and say so in the player's own chat.
-- The features call the same Api names as ever and run unchanged; nothing of it reaches the game.
--
-- This file is the switch. Api.pretendGroup and Api.pretendLoot hold the answers.
---@class RaidNightPretendMember
---@field name string
---@field class string?
---@field group integer
---@field rank integer 0 member, 2 leader
---@field dead boolean?

---@class RaidNightPretendFight
---@field name string
---@field seconds number
---@field totals table<RaidNightMeterKind, [string, number][]>
---@field died [string, number][]? a row for each death, as the meter lists them

---@class RaidNightHeldBack
---@field chat integer
---@field addon integer
---@field invites integer
---@field moves integer
---@field given integer

---@class RaidNightPretendWorld
---@field members RaidNightPretendMember[] in raid order: a member's place in the list is their raid index
---@field loot RaidNightLootSlot[] the open loot window
---@field corpse string? which corpse the open loot is from
---@field refuse boolean? the next hand-over is taken by the game and not carried out (bags full)
---@field buffs table<string, string[]> buff names by member name
---@field fights RaidNightPretendFight[] what the meter holds
---@field ahead number seconds the pretend clock runs ahead of the real one
---@field held RaidNightHeldBack how often something was kept from the game

local _, ns = ...
---@class ServicesApi
local Api = ns.module("Services.Api")
---@class ServicesApiPretend
---@field world RaidNightPretendWorld? set while pretending
---@field answers table<string, function> the Api functions the world answers, by name
---@field real table<string, function> the game's own versions of them, while pretending
local Pretend = ns.module("Services.Api.Pretend")
local call = Api.call

Pretend.answers = {}
Pretend.real = {}

-- Puts a pretend world in place of the game, or with nil puts the game back.
---@param world RaidNightPretendWorld?
function Api.pretend(world)
  for name, fn in pairs(Pretend.real) do
    Api[name] = fn
  end
  Pretend.real = {}
  Pretend.world = world
  if world then
    for name, fn in pairs(Pretend.answers) do
      Pretend.real[name] = Api[name]
      Api[name] = fn
    end
  end
end

---@return boolean
function Api.pretending()
  return Pretend.world ~= nil
end

-- The two questions test mode asks the game itself, whatever the pretend world says.
---@return boolean
function Api.inRealGroup()
  return call(IsInGroup) == true
end

---@return boolean
function Api.inRealCombat()
  return call(InCombatLockdown) == true
end
