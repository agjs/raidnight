-- Reads the items a plan names: reserves, held items and items for sale. Pure.
local _, ns = ...
---@class FeaturesPlanItems
local Items = ns.module("Features.Plan.Items")
---@type FeaturesPlan
local Plan = ns.module("Features.Plan")
---@type FeaturesPlanCheck
local Check = ns.module("Features.Plan.Check")

---@param raw any
---@return boolean
local function isItem(raw)
  return type(raw) == "table" and Check.isInteger(raw.i) and raw.i >= 1
end

---@param raw table
---@return string
local function itemName(raw)
  return Check.text(raw.n, 120) or ("Item " .. raw.i)
end

-- The list as given, empty when there is none, or nil and a sentence when it is too long.
---@param raw any
---@param what string
---@return table?, string?
local function bounded(raw, what)
  local list = type(raw) == "table" and raw or {}
  if #list > Plan.MAX_ITEMS then
    return nil, "The plan has too many " .. what .. "."
  end
  return list
end

-- A held item names one player.
---@param number any
---@param count integer
---@return integer?
local function onePlayer(number, count)
  return Check.isInteger(number) and number >= 1 and number <= count and number or nil
end

-- `readWho` checks who the entry names: a list of players for a reserve, one player for a held item.
---@param raw any
---@param what string
---@param count integer
---@param readWho fun(who: any, count: integer): integer|integer[]|nil
---@return table[]?, string?
local function readNamed(raw, what, count, readWho)
  local list, listErr = bounded(raw, what)
  if not list then
    return nil, listErr
  end
  local out = {}
  for i = 1, #list do
    local entry = list[i]
    if not isItem(entry) then
      return nil, "One of the " .. what .. " in the plan cannot be read."
    end
    local who = readWho(entry.p, count)
    if not who then
      return nil, "One of the " .. what .. " in the plan names a player who is not in it."
    end
    -- `b` is the position of the boss that drops the item: an older plan has none, and one that is no number goes
    local boss = Check.isInteger(entry.b) and entry.b >= 1 and entry.b or nil
    out[#out + 1] = { i = entry.i, n = itemName(entry), p = who, b = boss }
  end
  return out
end

-- The reserves, each with its extra reserves (`x`): the players who reserved the item more than once.
---@param raw any
---@param count integer
---@return RaidNightPlanReserve[]?, string?
local function readReserves(raw, count)
  local reserves, reservesErr = readNamed(raw, "reserves", count, Check.playerNumbers)
  if not reserves then
    return nil, reservesErr
  end
  for i = 1, #reserves do
    local extra = Check.extraReserves(raw[i].x, reserves[i].p) -- `raw[i]` is the entry `reserves[i]` was read from
    if not extra then
      return nil, "One of the reserves in the plan has an extra reserve for a player who did not reserve the item."
    end
    reserves[i].x = #extra > 0 and extra or nil
  end
  return reserves
end

---@param raw any
---@return RaidNightPlanSale[]?, string?
local function readSales(raw)
  local list, listErr = bounded(raw, "items for sale")
  if not list then
    return nil, listErr
  end
  local sales = {}
  for i = 1, #list do
    local entry = list[i]
    if not isItem(entry) or not Check.isInteger(entry.g) or entry.g < 0 then
      return nil, "One of the items for sale in the plan cannot be read."
    end
    sales[#sales + 1] = { i = entry.i, n = itemName(entry), g = entry.g }
  end
  return sales
end

-- Items.read(raw, playerCount) -> { reserves, holds, sales }, or nil and a sentence a player can read.
---@param raw table
---@param playerCount integer
---@return {reserves: RaidNightPlanReserve[], holds: RaidNightPlanHold[], sales: RaidNightPlanSale[]}?, string?
function Items.read(raw, playerCount)
  local reserves, reservesErr = readReserves(raw.reserves, playerCount)
  if not reserves then
    return nil, reservesErr
  end
  local holds, holdsErr = readNamed(raw.holds, "held items", playerCount, onePlayer)
  if not holds then
    return nil, holdsErr
  end
  local sales, salesErr = readSales(raw.sales)
  if not sales then
    return nil, salesErr
  end
  return { reserves = reserves, holds = holds, sales = sales }
end
