local ns = loadAddon({
  "Core/Namespace/Namespace.service.lua",
  "Services/Api/Api.core.service.lua",
  "Services/Api/Api.look.service.lua",
  "Services/Api/Api.stubs.test.lua",
})
local Api = ns.module("Services.Api")

---@param log string[]
---@return table
local function tooltip(log)
  local function method(name)
    return function(_, _, detail)
      log[#log + 1] = name .. (type(detail) == "string" and (" " .. detail) or "")
    end
  end
  return {
    SetOwner = method("owner"),
    SetHyperlink = function(_, link)
      log[#log + 1] = "link " .. link
    end,
    SetText = function(_, text)
      log[#log + 1] = "text " .. text
    end,
    Show = method("show"),
    Hide = method("hide"),
  }
end

describe("Api.classColor", function()
  it("gives the game's colour for a class", function()
    ns.withGlobals({
      C_ClassColor = {
        GetClassColor = function(class)
          return class == "MAGE" and { r = 0.25, g = 0.78, b = 0.92 } or nil
        end,
      },
    }, function()
      expect({ Api.classColor("MAGE") }).toEqual({ 0.25, 0.78, 0.92 })
      expect(Api.classColor("NOBODY")).toBeNil()
      expect(Api.classColor(nil)).toBeNil()
    end)
  end)

  it("reads the game's colour table when the function is missing, and gives nothing without either", function()
    ns.withGlobals({ C_ClassColor = false, RAID_CLASS_COLORS = { ROGUE = { r = 1, g = 0.96, b = 0.41 } } }, function()
      expect({ Api.classColor("ROGUE") }).toEqual({ 1, 0.96, 0.41 })
    end)
    ns.withGlobals({ C_ClassColor = false, RAID_CLASS_COLORS = false }, function()
      expect(Api.classColor("ROGUE")).toBeNil()
    end)
  end)
end)

describe("Api.itemIcon", function()
  it("gives the icon the game has, and nothing for an item it does not know", function()
    ns.withGlobals({
      C_Item = {
        GetItemIconByID = function(id)
          return id == 17064 and 134400 or 0
        end,
      },
    }, function()
      expect(Api.itemIcon(17064)).toBe(134400)
      expect(Api.itemIcon(990101)).toBeNil()
    end)
    ns.withGlobals({ C_Item = false }, function()
      expect(Api.itemIcon(17064)).toBeNil()
    end)
  end)
end)

describe("Api.showItemTooltip", function()
  it("shows the game's tooltip for an item the game knows", function()
    local log = {}
    ns.withGlobals({
      GameTooltip = tooltip(log),
      C_Item = {
        GetItemInfoInstant = function()
          return 17064
        end,
      },
    }, function()
      expect(Api.showItemTooltip({}, "item:17064", "Shard of the Scale")).toBe(true)
      Api.hideTooltip()
    end)
    expect(log).toEqual({ "owner ANCHOR_RIGHT", "link item:17064", "show", "hide" })
  end)

  it("shows the name alone for an item the game does not know", function()
    local log = {}
    ns.withGlobals({
      GameTooltip = tooltip(log),
      C_Item = {
        GetItemInfoInstant = function()
          return nil
        end,
      },
    }, function()
      expect(Api.showItemTooltip({}, "item:990101", "Warden's Keyring")).toBe(true)
    end)
    expect(log).toEqual({ "owner ANCHOR_RIGHT", "text Warden's Keyring", "show" })
  end)

  it("does nothing in a client whose tooltip lacks what it needs", function()
    ns.withGlobals({ GameTooltip = { SetText = function() end } }, function()
      expect(Api.showItemTooltip({}, "item:17064", "Shard of the Scale")).toBe(false)
      Api.hideTooltip()
    end)
    ns.withGlobals({ GameTooltip = false }, function()
      expect(Api.showItemTooltip({}, "item:17064", "Shard of the Scale")).toBe(false)
      Api.hideTooltip()
    end)
  end)
end)
