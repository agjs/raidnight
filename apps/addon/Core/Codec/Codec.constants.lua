local _, ns = ...
---@alias RaidNightDeflate fun(bytes: string): string?

---@class CoreCodec
---@field PREFIX string
---@field MAX_LENGTH integer
---@field PACKED_PREFIX string
---@field MAX_JSON integer
---@field ALPHABET string
local Codec = ns.module("Core.Codec")

Codec.PREFIX = "RN1"
-- A plan for 40 players with every reserve is about 15,000 characters. Anything far past that is not ours.
Codec.MAX_LENGTH = 400000
-- The same envelope with the JSON deflated first, for long texts: RNZ1:<checksum of the JSON>:<base64 of deflate>.
-- The game has deflate built in; the addon uses it only after checking, at start-up, that it works here.
Codec.PACKED_PREFIX = "RNZ1"
-- The most JSON a deflated text may unfold into: far above the largest report, far below what would hurt.
Codec.MAX_JSON = 2000000

Codec.ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"
