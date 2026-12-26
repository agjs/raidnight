-- Transfer: cutting a long text into addon messages and putting them back together. Pure.
--
-- The game carries at most 255 characters per addon message, so a plan travels as numbered pieces:
--   P:<transfer id>:<piece>/<pieces>:<text>
-- A receiver keeps one unfinished transfer per sender, and gives up on one that stalls or grows too large.
---@class RaidNightTransferState
---@field id string
---@field pieces integer
---@field got integer
---@field parts string[]
---@field t number

---@class RaidNightReceiver
---@field bySender table<string, RaidNightTransferState>

local _, ns = ...
---@class FeaturesSyncTransfer
---@field PIECE integer
---@field MAX_PIECES integer
---@field STALL_SECONDS integer
---@field BURST integer
---@field GAP_SECONDS number
local Transfer = ns.module("Features.Sync.Transfer")

Transfer.PIECE = 220 -- characters of text per message, leaving room for the header
Transfer.MAX_PIECES = 400 -- about 88,000 characters: several times the largest plan
Transfer.STALL_SECONDS = 120

-- Transfer.split("long text", "a1") -> { "P:a1:1/3:...", "P:a1:2/3:...", "P:a1:3/3:..." }, or nil when too long.
---@param text string
---@param id string
---@return string[]?
function Transfer.split(text, id)
  local pieces = math.ceil(#text / Transfer.PIECE)
  if pieces == 0 or pieces > Transfer.MAX_PIECES then
    return nil
  end
  local out = {}
  for i = 1, pieces do
    local from = (i - 1) * Transfer.PIECE + 1
    out[i] = "P:" .. id .. ":" .. i .. "/" .. pieces .. ":" .. text:sub(from, from + Transfer.PIECE - 1)
  end
  return out
end

---@return RaidNightReceiver
function Transfer.newReceiver()
  return { bySender = {} }
end

-- The parts of one message: transfer id, piece number, number of pieces and text. Nil when it is not a piece.
---@param message string
---@return string? id
---@return integer? piece
---@return integer? pieces
---@return string? text
local function parsePiece(message)
  local id, piece, pieces, text = message:match("^P:(%w+):(%d+)/(%d+):(.*)$")
  piece, pieces = tonumber(piece), tonumber(pieces)
  if not id or not piece or not pieces then
    return nil
  end
  if pieces < 1 or pieces > Transfer.MAX_PIECES or piece < 1 or piece > pieces then
    return nil
  end
  return id, piece, pieces, text
end

-- True when this piece is the next one of the transfer under way, and it has not stalled.
---@param state RaidNightTransferState?
---@param id string
---@param piece integer
---@param pieces integer
---@param now number
---@return boolean
local function continues(state, id, piece, pieces, now)
  if not state or state.id ~= id or state.pieces ~= pieces then
    return false
  end
  return piece == state.got + 1 and now - state.t <= Transfer.STALL_SECONDS
end

-- Takes one message. Returns the whole text when its last piece arrives. Otherwise returns nil, and "broken"
-- as a second value when this message shows that a transfer cannot be completed (a piece is missing, or its
-- start was never seen), so the receiver can ask for the text again.
-- Pieces must arrive in order, as the game delivers them.
---@param receiver RaidNightReceiver
---@param sender string?
---@param message string?
---@param now number
---@return string? text
---@return "broken"? problem
function Transfer.receive(receiver, sender, message, now)
  if type(sender) ~= "string" or type(message) ~= "string" then
    return nil
  end
  local id, piece, pieces, text = parsePiece(message)
  if not id then
    return nil
  end
  ---@cast piece -?
  ---@cast pieces -?
  local state = receiver.bySender[sender]
  if piece == 1 then
    state = { id = id, pieces = pieces, got = 0, parts = {}, t = now }
    receiver.bySender[sender] = state
  end
  if not continues(state, id, piece, pieces, now) then
    receiver.bySender[sender] = nil
    return nil, "broken"
  end
  state.got = piece
  state.parts[piece] = text
  state.t = now
  if piece < pieces then
    return nil
  end
  receiver.bySender[sender] = nil
  return table.concat(state.parts)
end

-- True when the receiver is in the middle of a transfer from this sender.
---@param receiver RaidNightReceiver
---@param sender string
---@return boolean
function Transfer.receiving(receiver, sender)
  return receiver.bySender[sender] ~= nil
end

-- Forgets transfers that stalled, so a sender who left mid-way does not hold memory.
---@param receiver RaidNightReceiver
---@param now number
function Transfer.sweep(receiver, now)
  for sender, state in pairs(receiver.bySender) do
    if now - state.t > Transfer.STALL_SECONDS then
      receiver.bySender[sender] = nil
    end
  end
end

-- ---------- pacing ----------

-- The game drops addon messages sent too fast: a short burst is fine, then about one a second.
Transfer.BURST = 8
Transfer.GAP_SECONDS = 1.2

-- Seconds to wait after sending piece number `piece` before sending the next one.
---@param piece integer
---@return number
function Transfer.gap(piece)
  if piece < Transfer.BURST then
    return 0
  end
  return Transfer.GAP_SECONDS
end
