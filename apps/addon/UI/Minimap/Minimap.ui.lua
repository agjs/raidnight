-- The addon's button on the minimap's rim, for everyone: the emblem. A click opens or closes the window, a
-- right-click opens it on the Loot tab, and dragging moves the button along the rim. There is no OnUpdate in this
-- addon, so the button does not follow the mouse while it is dragged: it goes where the mouse lets it go.
local _, ns = ...
---@class UIMinimap
local Minimap = ns.module("UI.Minimap")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type CoreStore
local Store = ns.module("Core.Store")
---@type UIWindow
local Window = ns.module("UI.Window")

---@type ForeverButton?
local button

-- Puts the button on the rim, at the angle that was saved.
---@param minimap table
local function place(minimap)
  if not button then
    return
  end
  local angle = tonumber(Store.setting("minimap")) or Store.DEFAULTS.minimap
  local radius = (tonumber(minimap:GetWidth()) or 140) / 2 + Minimap.OUT
  local across, up = Minimap.offset(angle, radius)
  button:ClearAllPoints()
  button:SetPoint("CENTER", minimap, "CENTER", across, up)
end

---@param minimap table
---@return ForeverButton
local function create(minimap)
  ---@type ForeverButton
  local made = CreateFrame("Button", "RaidNightMinimapButton", minimap)
  made:SetSize(Minimap.SIZE, Minimap.SIZE)
  made:SetFrameStrata("MEDIUM")
  made:SetFrameLevel((minimap:GetFrameLevel() or 0) + 8)
  local emblem = made:CreateTexture(nil, "ARTWORK")
  emblem:SetTexture(Api.texturePath("emblem"))
  emblem:SetAllPoints(made)
  made:SetAlpha(0.9)
  made:RegisterForClicks("LeftButtonUp", "RightButtonUp")
  made:RegisterForDrag("LeftButton")
  return made
end

---@param made ForeverButton
---@param minimap table
local function wire(made, minimap)
  made:SetScript("OnClick", function(_, mouseButton)
    if mouseButton == "RightButton" then
      Window.show("loot")
    else
      Window.toggle()
    end
  end)
  made:SetScript("OnEnter", function(self)
    self:SetAlpha(1)
    Api.showLinesTooltip(self, Minimap.lines(Window.statusLine()))
  end)
  made:SetScript("OnLeave", function(self)
    self:SetAlpha(0.9)
    Api.hideTooltip()
  end)
  made:SetScript("OnDragStop", function()
    local angle = Api.cursorAngle(minimap)
    if angle then
      Store.set("minimap", angle)
      place(minimap)
    end
  end)
end

-- Makes the button once. A client without a minimap gets none, and /rn opens the window as ever.
function Minimap.init()
  local minimap = Api.minimap()
  if button or not minimap then
    return
  end
  button = create(minimap)
  wire(button, minimap)
  place(minimap)
end
