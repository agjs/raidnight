-- Prep: the buff names that count, as patterns over the lower-cased English name.
local _, ns = ...
---@class FeaturesPrepConstants
---@field FLASK string[]
---@field FOOD string[]
local Constants = ns.module("Features.Prep.constants")

Constants.FLASK = { "^flask of ", " flask$", "^distilled wisdom$", "^supreme power$" }
Constants.FOOD = { "^well fed$", "^food$" }
