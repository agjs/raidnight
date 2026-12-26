-- Tooltips: adding a line, and hearing when an item tooltip is shown.
local _, ns = ...
---@class ServicesApi
local Api = ns.module("Services.Api")
local plain = Api.plain

-- Adds one wrapped line to a tooltip.
---@param tooltip table
---@param text string
function Api.addTooltipLine(tooltip, text)
  if type(GameTooltip_AddNormalLine) == "function" then
    pcall(GameTooltip_AddNormalLine, tooltip, text, true)
  elseif tooltip and tooltip.AddLine then
    pcall(tooltip.AddLine, tooltip, text, 1, 1, 1, true)
  end
end

---@param fn fun(tooltip: table, itemId: integer)
---@return fun(tooltip: table, link: any)
local function itemHandler(fn)
  return function(tooltip, link)
    local id = link and tonumber(tostring(link):match("item:(%d+)"))
    if id then
      local ok, err = pcall(fn, tooltip, id)
      if not ok and geterrorhandler then
        geterrorhandler()(err)
      end
    end
  end
end

---@param processor table
---@param itemType integer
---@param handle fun(tooltip: table, link: any)
---@return boolean
local function hookProcessor(processor, itemType, handle)
  processor.AddTooltipPostCall(itemType, function(tooltip, data)
    if tooltip and type(data) == "table" and plain(data.id) then
      handle(tooltip, "item:" .. data.id)
    end
  end)
  return true
end

---@param handle fun(tooltip: table, link: any)
---@return boolean
local function hookClassic(handle)
  local ok = pcall(GameTooltip.HookScript, GameTooltip, "OnTooltipSetItem", function(tooltip)
    local _, link = tooltip:GetItem()
    handle(tooltip, plain(link))
  end)
  return ok
end

-- Calls fn(tooltip, itemId) whenever an item tooltip is shown. Returns true when a hook was placed.
---@param fn fun(tooltip: table, itemId: integer)
---@return boolean
function Api.onItemTooltip(fn)
  local handle = itemHandler(fn)
  local processor = TooltipDataProcessor
  local itemType = Enum and Enum.TooltipDataType and Enum.TooltipDataType.Item
  if processor and processor.AddTooltipPostCall and itemType then
    return hookProcessor(processor, itemType, handle)
  end
  if GameTooltip and GameTooltip.HookScript and GameTooltip.GetItem then
    return hookClassic(handle)
  end
  return false
end
