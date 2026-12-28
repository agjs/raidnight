# The gear a raid asks for

A raid can ask for a minimum of gear: its gear bar. A leader sets it; a player under it is not signed up by their own
yes, is told why with the numbers, and can be let in by a leader. This page says what the steps mean, where the
numbers come from, and what happens to a player at each turn.

## The steps

A leader picks a step, never a number.

| Step | Gear score to enter | What it means |
| --- | --- | --- |
| None | none | Anyone can sign up. This is what a raid starts with. |
| Dungeon blues | 720 | All rares, item level 58 and up |
| 0.5 set or equal | 780 | Best dungeon gear, with some epics |
| Raid-geared | 900 | Mostly epics, item level 66 and up |

Each score sits just under what a character of that step really scores, so one missing ring or one weak slot does not
turn a player away:

| A level-60 character in | Scores about |
| --- | --- |
| the first dungeon sets, other slots in item level 60 rares | 745 |
| the second dungeon sets (the "0.5" sets), other slots in item level 63 rares | 800 |
| the first raid tier, other slots in item level 68 epics | 955 |

The same holds for whole characters in real gear: across every spec, a character in good dungeon rares scores 727 to
768, one in the best gear to be had before raids 786 to 818, one in raid gear 898 to 966. The steps are tested
against those characters (`apps/api/tests/lib/gear/gear-bar.test.ts`). A holy or discipline priest in full raid gear
scores 898, two under the last step: a leader lets them in.

## Where the numbers come from

- **Gear score** is the GearScoreLite formula the game's gear score addons use, so the number on the site is the one a
  player sees in game. Each worn item scores by its item level, its quality and its slot; the character's score is the
  sum. It counts quality, which an average item level does not: the 0.5 sets mix item level 55 epics with item level
  66 rares, and the score rates them rightly where the average would not. It also counts an empty slot as nothing.
- **Average item level** is shown beside the score on a player's profile: the mean over the worn items, shirt and
  tabard left out.
- **Item levels** come from our own table, `data/seed/item-levels.json`: the game client's own item tables for one
  named client build, completed from the gear the best-in-slot lists and the loot data describe. Battle.net gives no
  item level for this game's worn items. The table is built by `tools/items.py` and rebuilt for a new client build:
  see [tools](../maintainers/tools.md) and [data](../maintainers/data.md).
- **An item the table does not know** does not hold the score back and is not counted as nothing: it is counted as the
  average of the character's other items, for the weight of its slot. The number of such items is kept beside the
  score, and the server logs their ids (`gear_scores.unknown_items`) so the table can be extended.
- The score says "geared enough", never "geared for this role": it does not read stats. A hunter's ranged weapon
  weighs much more than their melee weapons, as in the addons.

## Who can be measured

Only a character verified with Battle.net whose worn gear has been read. A character that was typed in and never
verified has no gear on record for the bar, whatever the game shows under that name: the player is told to verify
first.

## What happens

- **Setting it.** A leader picks the step when starting a raid, and changes it later from "Gear needed" on the raid's
  page or its Organize page. A new raid starts on the step of its leader's default preset, when that preset has one.
  The bar is the raid's own: picking another preset for who plays first does not move it.
- **Everyone sees it.** The raid's page and the bot's card say "Needs: 0.5 set or equal · gear score 780".
- **Signing up.** A player at or over the bar signs up as ever. A player under it, on the site or with the bot's
  button, is not signed up and is told: the score the raid asks for and what that means, their own score, and that a
  leader can let them in. The try is kept for the leaders. Saying "can't make it" is never asked about gear.
- **No gear on record.** The player is told to verify with Battle.net, or to ask a leader.
- **A leader lets a player in.** Leaders see, under the line-up, who is under the bar: those who asked to join, with
  their score and "Let them in anyway", and those already signed up, with "Remove from raid". Let in, the player is
  signed up like anyone else, is told on Discord, and the bar no longer applies to them in that raid. It is on the
  raid's record with both numbers.
- **Raising the bar.** Nobody who is signed up is dropped. They stay in the raid, and the leaders see them on that
  list.
- **An open place.** When a player drops out, the place is offered only to players the bar lets in: over it, already
  signed up, or let in by a leader.
- **An invite link to the raid.** It joins the community as ever and lands on the raid's page, which shows what the
  raid asks for and the player's own gear against it.

## See also

- [How the planner works](design.md)
- [Database migrations](../development/migrations.md): `0003_gear_minimum`
