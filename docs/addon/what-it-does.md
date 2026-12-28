# What the addon does

What the addon does before, during and after a raid, and what it leaves alone.

**Before the raid.** On the raid's page a leader or helper presses **Addon**, then **Copy the plan for the addon**.
In game, `/rn plan`, paste, **Read the plan**. The leader's addon sends the plan to every raid member who has the
addon, so nobody else pastes anything.

**During the raid.**

- The **Raid** tab shows the next boss, who is missing, who sits it out, and who swaps before it. A leader can invite
  the missing players and tell the raid about the swaps with one click.
- **Sort the groups** puts the raid into the in-game groups the site planned for the next boss: one click, out of
  combat, leader or assistant. It moves a few players, waits for the game to confirm, and goes on until everyone is in
  place. Players the plan does not seat are moved only when they are in the way.
- Item tooltips say who reserved an item and who it is held for.
- The **Loot** tab shows what dropped with its reserves. A leader starts a roll: only the players who reserved the item
  count (anyone, when nobody reserved it), a player's first roll counts, ties are rolled again. A roll closes
  after 20 seconds, or as soon as every player who reserved the item (or tied) has rolled. A master looter hands the item
  over with one click; otherwise the leader trades it.
- When the leader or an assistant is the **master looter**, opening a boss's loot is enough. The items are rolled for one
  after the other, and each goes to its winner by itself; a held item goes to its player without a roll. Keep the loot
  open: when it is closed, the addon goes on once it is opened again. It leaves to the leader what it cannot settle: items
  for sale, items nobody rolled for, ties after two more rolls, and winners the game cannot give the item to. It starts no
  roll without a plan, or while `/rn quiet` keeps rolls out of raid chat. `/rn auto` turns all of this off and on.
- Everything is recorded without anyone doing anything: who was in the group and when, each boss fight, who was dead at
  the end, ready checks (flask and food), the game's own damage and healing totals, and who got which item.

**After the raid.** `/rn report`, copy, and paste it into the same **Addon** drawer on the raid's page. The site shows
what the report would change, and saves it when you agree: attendance for the players who were meant to play, and the loot.

## What it does not do

- It does not talk to the internet. Addons cannot; text you copy is the only thing that moves.
- It does not read fights live. This client hides combat values from addons during a boss fight, so the addon reads the
  game's own meter a few seconds after the fight ends.
- It does not choose who gets loot. The plan and the highest roll do; the addon only follows them.
- Flask and food are recognised by their English buff names. In another language the report says nothing about
  preparation.
