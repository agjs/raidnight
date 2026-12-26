local ns = loadAddon({ "Core/Namespace/Namespace.service.lua", "Features/Sync/Sync.transfer.utils.lua" })
local Transfer = ns.module("Features.Sync.Transfer")

---@param receiver RaidNightReceiver
---@param sender string
---@param messages string[]
---@param now number
---@return string?
local function feed(receiver, sender, messages, now)
  local result
  for i = 1, #messages do
    result = Transfer.receive(receiver, sender, messages[i], now + i)
  end
  return result
end

describe("Transfer", function()
  local text = string.rep("abcdefghij", 70) -- 700 characters: four pieces

  it("cuts a text into pieces that fit an addon message", function()
    local messages = Transfer.split(text, "a1")
    expect(#messages).toBe(4)
    for i = 1, #messages do
      expect(#messages[i] <= 255).toBe(true)
    end
    expect(messages[1]:sub(1, 9)).toBe("P:a1:1/4:")
  end)

  it("puts the pieces back together", function()
    expect(feed(Transfer.newReceiver(), "Brakk", Transfer.split(text, "a1"), 100)).toBe(text)
  end)

  it("carries a text with colons, slashes and plus signs", function()
    local odd = "RN1:0a1b2c3d:AB+/cd==:" .. string.rep("x/y:z", 60)
    expect(feed(Transfer.newReceiver(), "Brakk", Transfer.split(odd, "b2"), 100)).toBe(odd)
  end)

  it("keeps two senders apart", function()
    local receiver = Transfer.newReceiver()
    local lower, upper = Transfer.split(text, "a1"), Transfer.split(text:upper(), "b1")
    for i = 1, 3 do
      Transfer.receive(receiver, "Brakk", lower[i], 100)
      Transfer.receive(receiver, "Vexa", upper[i], 100)
    end
    expect(Transfer.receive(receiver, "Brakk", lower[4], 101)).toBe(text)
    expect(Transfer.receive(receiver, "Vexa", upper[4], 101)).toBe(text:upper())
  end)

  it("gives up when a piece is missing, and recovers on the next transfer", function()
    local receiver = Transfer.newReceiver()
    local messages = Transfer.split(text, "a1")
    Transfer.receive(receiver, "Brakk", messages[1], 100)
    expect(Transfer.receive(receiver, "Brakk", messages[3], 101)).toBeNil()
    expect(Transfer.receive(receiver, "Brakk", messages[4], 102)).toBeNil()
    expect(feed(receiver, "Brakk", Transfer.split(text, "a2"), 200)).toBe(text)
  end)

  it("gives up on a transfer that stalls", function()
    local receiver = Transfer.newReceiver()
    local messages = Transfer.split(text, "a1")
    Transfer.receive(receiver, "Brakk", messages[1], 100)
    expect(Transfer.receive(receiver, "Brakk", messages[2], 100 + Transfer.STALL_SECONDS + 1)).toBeNil()
    Transfer.receive(receiver, "Vexa", messages[1], 100)
    Transfer.sweep(receiver, 100 + Transfer.STALL_SECONDS + 1)
    expect(receiver.bySender.Vexa).toBeNil()
  end)

  it("ignores messages that are not pieces", function()
    local receiver = Transfer.newReceiver()
    for _, bad in ipairs({ "hello", "P:a1:0/3:x", "P:a1:4/3:x", "P:a1:1/99999:x", "P::1/1:x", "P:a1:x/1:y" }) do
      expect(Transfer.receive(receiver, "Brakk", bad, 100)).toBeNil()
    end
    expect(Transfer.receive(receiver, nil, "P:a1:1/1:x", 100)).toBeNil()
    expect(Transfer.receive(receiver, "Brakk", nil, 100)).toBeNil()
  end)

  it("refuses to send a text that is empty or far too long", function()
    expect(Transfer.split("", "a1")).toBeNil()
    expect(Transfer.split(string.rep("x", Transfer.PIECE * Transfer.MAX_PIECES + 1), "a1")).toBeNil()
  end)

  it("sends a short burst at once and then paces itself", function()
    expect(Transfer.gap(1)).toBe(0)
    expect(Transfer.gap(Transfer.BURST - 1)).toBe(0)
    expect(Transfer.gap(Transfer.BURST)).toBe(Transfer.GAP_SECONDS)
    expect(Transfer.gap(Transfer.BURST + 50)).toBe(Transfer.GAP_SECONDS)
  end)

  it("says when a transfer broke, so the text can be asked for again", function()
    local receiver = Transfer.newReceiver()
    local messages = Transfer.split(text, "a1")
    -- the start was never seen
    expect(select(2, Transfer.receive(receiver, "Brakk", messages[3], 100))).toBe("broken")
    -- a piece went missing
    Transfer.receive(receiver, "Brakk", messages[1], 100)
    expect(Transfer.receiving(receiver, "Brakk")).toBe(true)
    expect(select(2, Transfer.receive(receiver, "Brakk", messages[3], 101))).toBe("broken")
    expect(Transfer.receiving(receiver, "Brakk")).toBe(false)
    -- an ordinary piece is not "broken"
    expect(select(2, Transfer.receive(receiver, "Brakk", messages[1], 102))).toBeNil()
  end)
end)
