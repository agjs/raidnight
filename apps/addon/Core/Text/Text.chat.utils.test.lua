local ns = loadAddon({
  "Core/Namespace/Namespace.service.lua",
  "Core/Text/Text.colors.constants.lua",
  "Core/Text/Text.utils.lua",
  "Core/Text/Text.names.utils.lua",
  "Core/Text/Text.chat.utils.lua",
  "Core/Text/Text.format.utils.lua",
  "Core/Text/Text.service.lua",
})
local Text = ns.module("Core.Text")

describe("Text.chatLines", function()
  local link = "|cffa335ee|Hitem:17064:0:0|h[Shard of the Scale]|h|r"

  it("leaves a short message alone", function()
    expect(Text.chatLines("hello there", 255)).toEqual({ "hello there" })
  end)

  it("breaks a long message at spaces, never inside an item link", function()
    local names = {}
    for i = 1, 30 do
      names[i] = "Player" .. i .. " Surname" .. i
    end
    local text = link .. " is reserved by " .. table.concat(names, ", ") .. ". " .. link .. " again."
    local lines = Text.chatLines(text, 255, 4)
    expect(#lines > 1).toBe(true)
    for _, line in ipairs(lines) do
      expect(#line <= 255).toBe(true)
      local _, opens = line:gsub("|H", "")
      local _, closes = line:gsub("|h|r", "")
      expect(opens).toBe(closes)
    end
    expect(table.concat(lines, " ")).toBe(text)
  end)

  it("keeps to the number of lines allowed", function()
    expect(#Text.chatLines(string.rep("word ", 400), 255, 3) <= 3).toBe(true)
  end)

  it("drops a message it cannot break rather than cutting a link", function()
    expect(Text.chatLines(string.rep("x", 300), 255)).toEqual({})
  end)
end)
