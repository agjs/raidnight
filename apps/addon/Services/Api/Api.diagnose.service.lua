-- What this client offers: the list behind `/rn check`.
local _, ns = ...
---@class RaidNightClientCheck
---@field what string
---@field ok boolean
---@field note string?

---@class ServicesApi
local Api = ns.module("Services.Api")
local call, plain = Api.call, Api.plain

---@param value any
---@return boolean
local function isFunction(value)
  return type(value) == "function"
end

---@param checks RaidNightClientCheck[]
---@param what string
---@param ok any
---@param note? string
local function addCheck(checks, what, ok, note)
  checks[#checks + 1] = { what = what, ok = ok and true or false, note = note }
end

---@param checks RaidNightClientCheck[]
local function checkChat(checks)
  local chat = C_ChatInfo
  addCheck(checks, "Your name, as the game gives it", Api.playerName() ~= nil, Api.playerName())
  addCheck(checks, "Sharing the plan with the raid", isFunction(chat and chat.SendAddonMessage))
  local canAnnounce = isFunction(chat and chat.SendChatMessage) or isFunction(SendChatMessage)
  addCheck(checks, "Raid chat announcements", canAnnounce)
end

---@param checks RaidNightClientCheck[]
local function checkGroup(checks)
  local party, auras = C_PartyInfo, C_UnitAuras
  addCheck(checks, "Group list", isFunction(GetRaidRosterInfo) and isFunction(GetNumGroupMembers))
  addCheck(checks, "Invites", isFunction(party and party.InviteUnit))
  addCheck(checks, "Sorting the raid groups", isFunction(SetRaidSubgroup) and isFunction(SwapRaidSubgroup))
  addCheck(checks, "Buffs at a ready check", isFunction(auras and auras.GetAuraDataByIndex))
end

---@param checks RaidNightClientCheck[]
local function checkLoot(checks)
  local item = C_Item
  addCheck(checks, "Item details", isFunction(item and item.GetItemInfo))
  addCheck(checks, "Loot window", isFunction(GetNumLootItems) and isFunction(GetLootSlotLink))
  addCheck(
    checks,
    "Handing out loot as master looter",
    isFunction(GiveMasterLoot) and isFunction(GetMasterLootCandidate) and isFunction(IsMasterLooter),
    call(IsMasterLooter) == true and "you are the master looter" or "you are not the master looter right now"
  )
end

---@param checks RaidNightClientCheck[]
local function checkMeter(checks)
  local ok, why = false, "this client has no damage meter for addons"
  if C_DamageMeter and C_DamageMeter.IsDamageMeterAvailable then
    local available, reason = call(C_DamageMeter.IsDamageMeterAvailable)
    ok = available == true
    why = ok and (#Api.meterSessions() .. " fights held") or tostring(plain(reason) or "not available")
  end
  addCheck(checks, "The game's damage meter", ok, why)
end

---@type table<RaidNightDeathsSource, string>
local DEATHS_NOTES = {
  meter = "counted by the game's damage meter",
  events = "counted from the game's death events",
}

-- Which way of counting deaths this client offers. With neither, a report carries no deaths at all.
---@param checks RaidNightClientCheck[]
local function checkDeaths(checks)
  local source = Api.deathsSource()
  local note = source and DEATHS_NOTES[source] or "this client offers no way to count them: reports have none"
  addCheck(checks, "Deaths in boss fights", source ~= nil, note)
end

---@return string?
local function tooltipSystem()
  return (TooltipDataProcessor and TooltipDataProcessor.AddTooltipPostCall and "new tooltip system")
    or (GameTooltip and GameTooltip.HookScript and "classic tooltip hook")
end

---@param checks RaidNightClientCheck[]
local function checkTooltips(checks)
  local system = tooltipSystem()
  addCheck(checks, "Reserves in item tooltips", system ~= nil, system or nil)
end

---@param checks RaidNightClientCheck[]
local function checkTexts(checks)
  local secrets = C_Secrets and C_Secrets.HasSecretRestrictions and call(C_Secrets.HasSecretRestrictions)
  addCheck(checks, "Shorter texts (the game's own compression)", Api.deflateWorks())
  local note = secrets == true and "yes: fights are read after they end" or "no"
  addCheck(checks, "Values hidden during boss fights", true, note)
end

-- A list of { what, ok, note } for `/rn check`: the first thing to run in a new client version. It tells a
-- player (and whoever maintains the addon) which features can work here, before a raid depends on them.
---@return RaidNightClientCheck[]
function Api.diagnose()
  local checks = {}
  checkChat(checks)
  checkGroup(checks)
  checkLoot(checks)
  checkMeter(checks)
  checkDeaths(checks)
  checkTooltips(checks)
  checkTexts(checks)
  return checks
end
