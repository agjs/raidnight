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

describe("Text.say", function()
  it("prints to chat under the addon's name", function()
    local printed = {}
    local before = print
    rawset(_G, "print", function(line)
      printed[#printed + 1] = line
    end)
    Text.say("Plan loaded.")
    rawset(_G, "print", before)
    expect(Text.plain(printed[1])).toBe("Raid Night: Plan loaded.")
  end)
end)
