local ns = loadAddon(require("toc-files")({ "Core/Namespace/", "Core/Text/", "Core/Json/", "Features/Bosses/" }))
local Bosses = ns.module("Features.Bosses")

---@param visit fun(boss: table, raid: table)
local function each(visit)
  for _, raid in ipairs(Bosses.RAIDS) do
    for _, boss in ipairs(raid.bosses) do
      visit(boss, raid)
    end
  end
end

describe("Bosses texts", function()
  it("has a strategy for every boss the site knows, in the site's order and under its names", function()
    local file = assert(io.open("../../data/raids.json"))
    local site = assert(ns.module("Core.Json").decode(file:read("*a")))
    file:close()
    local wanted, have = {}, {}
    for _, raid in ipairs(site.raids) do
      for _, boss in ipairs(raid.bosses) do
        wanted[#wanted + 1] = raid.name .. ": " .. boss.name
      end
    end
    each(function(boss, raid)
      have[#have + 1] = raid.name .. ": " .. boss.name
    end)
    expect(have).toEqual(wanted)
  end)

  it("keeps every line short enough for its row, and two to four lines for everyone and each role", function()
    each(function(boss)
      for _, role in ipairs(Bosses.ROLES) do
        local lines = boss[role[1]]
        expect(#lines >= 2 and #lines <= 4).toBe(true)
        for _, line in ipairs(lines) do
          expect(#line <= 52 and line or "too long: " .. line).toBe(line)
          expect(line:sub(-1) ~= "." and line or "ends with a dot: " .. line).toBe(line)
        end
      end
    end)
  end)

  it("tells what every fight is about and where raids fail, short enough to read before a pull", function()
    local stories = 0
    each(function(boss)
      local about, fails = Bosses.story(boss.id)
      expect(#about >= 250 and #about <= 420 and boss.id or boss.id .. ": " .. #about).toBe(boss.id)
      expect(#fails >= 80 and #fails <= 160 and boss.id or boss.id .. ": " .. #fails).toBe(boss.id)
      for _, text in ipairs({ about, fails }) do
        expect(text:sub(-1)).toBe(".")
        expect(text:find("  ", 1, true)).toBeNil()
        expect(text:find("[\128-\255]")).toBeNil() -- plain letters: no dash or quote that a font may lack
      end
      stories = stories + 1
    end)
    local listed = 0
    for _, list in ipairs({ Bosses.ABOUT_BARROW, Bosses.ABOUT_HYJAL }) do
      for _ in pairs(list) do
        listed = listed + 1
      end
    end
    expect(listed).toBe(stories)
  end)

  it("fits what a role does into one chat line", function()
    each(function(boss)
      local lines = Bosses.chatLines(boss.id)
      expect(#lines).toBe(5)
      for _, line in ipairs(lines) do
        expect(#line <= 255).toBe(true)
      end
    end)
  end)
end)

describe("Bosses.idOf", function()
  it("finds a boss by its name, however it is written, and nothing for a stranger", function()
    expect(Bosses.idOf("Sonya Darkhallow")).toBe("sonya-darkhallow")
    expect(Bosses.idOf("the wild king")).toBe("the-wild-king")
    expect(Bosses.idOf("Deepscar Matriarch")).toBeNil()
    expect(Bosses.idOf(nil)).toBeNil()
  end)
end)

describe("Bosses.place", function()
  it("says which boss of which raid it is, and starts at the first one", function()
    local place = Bosses.place("sonya-darkhallow")
    expect(place.raid.name).toBe("The Barrow Deeps")
    expect(place.number).toBe(8)
    expect(Bosses.place(nil).boss.name).toBe("Chillhowl")
    expect(Bosses.place("nobody").boss.name).toBe("Chillhowl")
  end)
end)

describe("Bosses.step", function()
  it("goes on into the next raid, and stops at both ends", function()
    expect(Bosses.step("chillhowl", 1)).toBe("elder-tangleclaw")
    expect(Bosses.step("umbrinoth", 1)).toBe("bandalar")
    expect(Bosses.step("bandalar", -1)).toBe("umbrinoth")
    expect(Bosses.step("chillhowl", -1)).toBeNil()
    expect(Bosses.step("onyxia", 1)).toBeNil()
  end)
end)

describe("Bosses.chatLines", function()
  it("starts with the boss's name, then one line for each role", function()
    local lines = Bosses.chatLines("sonya-darkhallow")
    expect(lines[1]:sub(1, 60)).toBe("Sonya Darkhallow: Dark at 75, 50 and 25%: stack on the tank.")
    expect(lines[2]).toBe(
      "Tanks: Fight at the outer wall, your back to it. Shadow Strike: other tank taunts at once. "
        .. "Dark: stand on the next raid marker. Avatar: off-tank holds it next to Sonya."
    )
    expect(lines[5]:sub(1, 7)).toBe("Ranged:")
  end)
end)

describe("Bosses.stretches", function()
  -- Every text about a boss: its story, and each line of its strategy.
  local function eachLine(boss, visit)
    for _, text in ipairs({ Bosses.story(boss.id) }) do
      visit(text)
    end
    for _, role in ipairs(Bosses.ROLES) do
      for _, text in ipairs(boss[role[1]]) do
        visit(text)
      end
    end
  end

  it("cuts a line around the words that stand for an ability", function()
    local cut = Bosses.stretches("sonya-darkhallow", "Shadow Strike: other tank taunts at once")
    expect(#cut).toBe(2)
    expect(cut[1].text).toBe("Shadow Strike")
    expect(cut[1].spell.id).toBe(1292387)
    expect(cut[2]).toEqual({ text = ": other tank taunts at once" })
    cut = Bosses.stretches("dellynar-songwood", "First tank's Orb: 3 of you block it")
    expect(cut[2].text).toBe("Orb")
    expect(cut[2].spell.name).toBe("Arcane Orb")
  end)

  it("takes whole words only, and the longer of two that start at one place", function()
    expect(Bosses.stretches("sylvestris-dusksong", "He leaps, no sleap")).toEqual({ { text = "He leaps, no sleap" } })
    local cut = Bosses.stretches("the-wild-king", "Wild Form: stay off")
    expect(cut[1].text).toBe("Wild Form")
    expect(Bosses.stretches("bandalar", "Kill every Treant")[2].text).toBe("Treant")
  end)

  it("leaves a line of a boss without abilities as it is", function()
    expect(Bosses.stretches("nobody", "Shadow Strike")).toEqual({ { text = "Shadow Strike" } })
  end)

  it("loses no letter of any line, and finds every word that is listed for a boss", function()
    local bosses = 0
    for _, raid in ipairs(Bosses.RAIDS) do
      for _, boss in ipairs(raid.bosses) do
        bosses = bosses + 1
        local found = {}
        eachLine(boss, function(text)
          local joined = ""
          for _, stretch in ipairs(Bosses.stretches(boss.id, text)) do
            joined = joined .. stretch.text
            found[stretch.spell and stretch.text or ""] = true
          end
          expect(joined).toBe(text)
        end)
        for _, spell in ipairs(assert(Bosses.SPELLS[boss.id], boss.id)) do
          local seen = found[spell.name]
          for _, word in ipairs(spell.words or {}) do
            expect({ boss.id, word, found[word] }).toEqual({ boss.id, word, true })
            seen = true
          end
          expect({ spell.name, seen }).toEqual({ spell.name, true })
        end
      end
    end
    expect(bosses).toBe(23)
  end)
end)
