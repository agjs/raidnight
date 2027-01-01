# Raid Night

Raid Night is the in-game side of [raidnight.party](https://raidnight.party), a free raid planner for WoW: Forever
communities. On the site a community plans its raids: who plays, who swaps in for which boss, which groups people
stand in, and which items players have reserved. This addon brings that plan into the game, helps the leader run the
night from it, and writes down what happened so the site can fill in attendance and loot.

The addon is useful only together with a raid planned on the site.

## For the raid leader

- **The plan in game.** Paste the plan once. The Raid tab shows the next boss, who is missing, who is here but sits
  this boss out, and who is in the group without a place in the plan.
- **Invites and swaps.** One click invites the missing players. Before a boss with changes, one click tells the raid
  who sits out and who comes in.
- **Boss strategies.** What each role does on every boss, in a few short lines on the Raid tab's Boss Guides page. One
  click shares it to the group's chat before the pull.
- **Sort the groups.** One click puts the raid into the groups the site planned for the next boss. It works out of
  combat, for the leader or an assistant, and moves a few players at a time until everyone is in place.
- **Reserve rolls.** Open a boss's loot and the Loot tab lists its epic items, and any item in the plan, with who
  reserved each. Start a roll and only the players who reserved the item count; when nobody reserved it, anyone may
  roll. A player's first roll counts, the roll closes after 20 seconds or once every player who reserved the
  item has rolled, and ties are rolled again, up to twice. A master looter hands the item to the winner with one click.
- **A boss's loot in one click.** As master looter with the plan you pasted, open the boss's loot and click
  **Hand out this loot**. The items are rolled for one after the other, and each goes to its winner; a held item goes
  to its player without a roll. Keep the loot open: it stops when the loot window closes. `/rn auto` hands out every
  loot you open with no click at all, and turns that off again. It is off at first.
- **The night's record.** Who was in the group and when, every boss fight, who was dead at the end, ready checks with
  flask and food, the game's own damage and healing totals, and who got which item are recorded without anyone doing
  anything.

## For players

- You paste nothing. When your leader uses Raid Night, the plan arrives by itself while you are in their raid.
- The Raid tab shows the next boss and who sits it out.
- Its Boss Guides page tells you what your role does on any boss, with or without a plan.
- Item tooltips say who reserved an item and who it is held for.
- Rolls are counted the same way for everyone: the leader's addon counts them and says the winner in raid chat.

## How the plan gets into the game

Addons cannot reach the internet, so the plan travels as text that you copy and paste.

1. On the raid's page at raidnight.party, press **Addon**, then **Copy the plan for the addon**.
2. In game, type `/rn plan`, paste with Ctrl+V and press **Read the plan**. A cut or damaged text is refused.
3. The leader's addon sends the plan to every raid member who has the addon.
4. After the raid, type `/rn report`, copy the text with Ctrl+C and paste it into the same **Addon** drawer on the
   raid's page. The site shows what the report would change and saves it when you agree.

## Commands

- `/rn` opens or closes the window.
- `/rn plan` opens the box to paste the raid plan from the site.
- `/rn report` shows tonight's report to copy for the site.
- `/rn share` sends the plan to the raid's addons (leader or assistant).
- `/rn sort` puts the raid into the planned groups for the next boss (leader or assistant).
- `/rn finish` finishes tonight's record, so the next pull starts a new one.
- `/rn auto` hands out every loot by itself, or only by your click again (master looter).
- `/rn quiet` stops or starts saying rolls and winners in raid chat.
- `/rn check` lists what this game client lets the addon do.
- `/rn clear` forgets the loaded plan.

`/raidnight` works in place of `/rn`.

## Open source

Raid Night is open source under the MIT licence: the addon, the website and the Discord bot are all in one public
repository, [github.com/agjs/raidnight](https://github.com/agjs/raidnight). You can read every line, report a problem,
suggest an idea or host the whole thing for your own community.

## What it never does

- **It does not play for you.** It casts nothing, targets nothing and makes no decision in a fight. Inviting and
  sorting the groups happen when the leader clicks, and only then. A boss's loot is rolled for and handed out when the
  master looter clicks **Hand out this loot**, or for every loot once they turned that on with `/rn auto`.
- **It does not choose who gets loot.** The plan you pasted and the highest roll do. The addon follows them, and only
  a plan you pasted yourself: a plan another player's addon sent shows the reserves, but hands nothing out without your
  click. A result it cannot tie to the corpse in front of you, and an item the game did not hand over in time, wait
  for your click too.
- **It does not talk to the internet.** The only things that leave your game are the text you copy yourself and the
  plan the leader's addon sends to the other raid members' addons inside the game.
- **It does not read fights live.** It reads the game's own meter a few seconds after a boss fight ends.
- **It costs nothing and shows no advertising.** There is no paid version and nothing to unlock.
- **It hides nothing.** The Lua source is in the download, unobfuscated, and it is published under the MIT licence.

## Privacy

The addon keeps the loaded plan and the night's record in its own saved-variables file (`RaidNightDB`) on your
computer. The record holds character names, boss fights, ready checks, the game's meter totals and loot. It leaves your
computer only when you copy the report and paste it on the site. A plan sent by another player is accepted only from
the raid's leader or an assistant.

## Requirements

- A WoW: Forever game client (game version 1.60.1 or later).
- A raid planned on [raidnight.party](https://raidnight.party).
- For the leader's actions (invites, sorting the groups, rolls): raid leader or assistant. Handing out items
  needs master loot.

To install by hand, unzip the download into `World of Warcraft\_forever_\Interface\AddOns\` so that you get
`AddOns\RaidNight\RaidNight.toc`, then restart the game.

## Questions

**Does every raid member need the addon?**
No. The leader's addon is enough to see the plan, sort the groups and run the rolls. Members who install it also see
the plan and the reserves in item tooltips.

**I am not the leader. Do I have to paste the plan?**
No. It arrives from the leader's or an assistant's addon when you are in their raid.

**Sort the groups did nothing.**
It works only out of combat, in a raid group, for the leader or an assistant, and only when someone is in the wrong
group. Players the plan does not seat are moved only when they are in the way.

**Somebody rolled and it was not counted.**
When an item has reserves, only the players who reserved it count, and only a player's first roll.

**The report says nothing about flasks and food.**
Flask and food are recognised by their English buff names. In another game language that part of the report is empty.

**Can I stop the addon from writing in raid chat?**
Yes: `/rn quiet`. Rolls are still counted and shown in the leader's window, but none starts by itself.

**The addon did not hand an item out. Why?**
It hands an item out by itself only when nothing is in doubt, because the game cannot take a hand-over back. Give the
item with **Give to ...** on the Loot tab. The addon's chat line says what stopped it: a plan you did not paste
yourself, a roll from before a reload or from another corpse, a second copy of a held item, or an item the game did not
hand over in time.

**Something does not work on my client.**
Type `/rn check`. It lists what the game client lets the addon do. Include that list when you report a problem.

## Links

- The site: [raidnight.party](https://raidnight.party)
- Source code and issues: [github.com/agjs/raidnight](https://github.com/agjs/raidnight)

Raid Night is fan-made. It is not affiliated with or endorsed by Blizzard Entertainment. World of Warcraft is a
trademark of Blizzard Entertainment, Inc.
