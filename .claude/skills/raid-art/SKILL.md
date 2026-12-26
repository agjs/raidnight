---
name: raid-art
description: Use when the raid planner needs an illustration made or fixed - page backdrops, raid and boss header art, empty states, role or class emblems, Discord bot avatar. Claude cannot draw; this drives Codex's built-in image generation through tools/art/generate.sh.
---

# Raid art (via Codex image generation)

Claude can look at images but not make them. Codex has OpenAI's image model built in and runs on
the owner's ChatGPT login, so `tools/art/generate.sh` hands it a prompt and reference images and
copies back the result. Adapted from an earlier image-generation skill.

## What we may and may not draw

This is a fan-made tool for a Blizzard game. All art is original high fantasy. Never ask for, and
reject any result that shows, a recognisable Blizzard character, creature design, faction emblem,
logo, class icon, game interface or named location. Describe things generically ("an ancient black
dragon in a volcanic cave"), never by name. No text in images; the app sets all words itself.

## House style

Painterly fantasy concept art in oils: grown-up and cinematic, warm lantern and dusk light, luminous teal, emerald,
gold and deep violet, edges fading into the app's dark ground. Every prompt in `tools/art/prompts/` carries the style
paragraph; copy it from one of the same kind (`hero-*` for page headings, `cover-*` for profile covers) and attach an
existing picture of that kind as the style reference. Faces are natural and varied; profile covers are places without
people. Where pictures may appear at all is in `docs/agents/look-and-feel.md`.

## Steps

1. Write the prompt to `tools/art/prompts/<name>.txt`: a `Style:` paragraph (the house style), a
   `Subject:` paragraph, where empty space must be left for text, the aspect ratio, and always end
   with the `Avoid:` line from an existing prompt.
2. Generate. A run takes a few minutes; run it in the background and keep working.
   ```sh
   tools/art/generate.sh art/<name>.png tools/art/prompts/<name>.txt [style-ref.png] [edit-target.png]
   ```
3. Look at the result (Read the PNG). Check: no text or logos crept in, nothing from the forbidden
   list, the quiet area for text is really quiet, it sits well on the app's dark ground (#12141a).
4. Fix with an edit, not a fresh roll: attach the style reference first and the bad result second,
   say which is the EDIT TARGET, list only the corrections, and ask to keep the rest exactly.
5. Turn the painting into the picture the app shows: `tools/art/hero.py` for a page heading, `tools/art/icons.py` for
   an icon sheet (see `docs/maintainers/tools.md`). `art/` is local and git-ignored.
6. Commit the prompt and the picture written to `apps/ui/public/` together.

## If Codex fails

- `model ... is not supported when using Codex with a ChatGPT account`: pick a model from
  `~/.codex/models_cache.json` and set `CODEX_IMAGE_MODEL`.
- "No prompt provided": the prompt was swallowed by `-i`; the script puts it after `--`.
- MCP auth errors in the log are noise.
