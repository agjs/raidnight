-- Api: the files in Services/Api are the only ones that call WoW game functions. This one loads first and holds
-- what the others share.
--
-- Every call is guarded: a function that is missing, renamed or failing in a future client turns one feature off
-- instead of breaking the addon. Checked against the Forever 1.60.1 API export (github.com/Atraeau/WoW-Addons).
--
-- This client hides some values from addons while a boss fight is on ("secret values"). A secret value cannot be
-- compared, joined to text or used as a table key without raising an error, so everything read from a unit goes
-- through `Api.plain`, which gives nil for a secret.
local _, ns = ...
---@class ServicesApi
---@field MAX_RAID integer
---@field MAX_AURAS integer
local Api = ns.module("Services.Api")

---@type (fun(value: any): boolean)?
local isSecret = issecretvalue

---@generic T
---@param value T
---@return T?
function Api.plain(value)
  if value == nil or (isSecret and isSecret(value)) then
    return nil
  end
  return value
end

---@param ok boolean
---@param ... any
---@return any ...
local function unlessFailed(ok, ...)
  if not ok then
    return nil
  end
  return ...
end

-- Api.call(fn, ...) -> the function's results, or nil when it is missing or raises an error.
---@param fn any
---@param ... any
---@return any ...
function Api.call(fn, ...)
  if type(fn) ~= "function" then
    return nil
  end
  return unlessFailed(pcall(fn, ...))
end

Api.MAX_RAID = 40
Api.MAX_AURAS = 40

-- ---------- time and identity ----------

---@return number
function Api.now()
  return Api.call(GetServerTime) or time()
end

-- The time of day of a moment, as the player's clock shows it: "20:41".
---@param at number
---@return string
function Api.clock(at)
  local text = Api.call(date, "%H:%M", at)
  return type(text) == "string" and text or ""
end

---@return string?
function Api.playerName()
  return Api.plain(Api.call(UnitName, "player"))
end
