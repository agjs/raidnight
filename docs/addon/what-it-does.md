# What the addon does

What the addon does before, during and after a raid, and what it leaves alone.

**Before the raid.** On the raid's page a leader or helper presses **Addon**, then **Copy the plan for the addon**.
In game, `/rn plan`, paste, **Read the plan**. The leader's addon sends the plan to every raid member who has the
addon, so nobody else pastes anything. A master looter who wants the addon to hand loot out pastes the plan too.

**During the raid.**

- The **Raid** tab shows the next boss and how many of its players are here. Only what is not as planned gets a line,
  with names in their class colours: who is missing, who sits the boss out, who is in the group without a place in
  the plan, and who swaps before the boss. A leader can invite the missing players and tell the raid about the swaps
  with one click.
- The planned groups are drawn as boxes, one per group. A player who sits in another group right now has that group's
  number beside the name.
- **Sort the groups** puts the raid into the in-game groups the site planned for the next boss: one click, out of
  combat, leader or assistant. It moves a few players, waits for the game to confirm, and goes on until everyone is in
  place. Players the plan does not seat are moved only when they are in the way.
- The Raid tab's second page, **Boss Guides**, explains every boss of the supported raids: what the fight is about
  and where raids fail at it, then what each role does in a few short lines, with the player's own role first. It opens
  on the next boss, and a list opens any other. It needs no plan. The abilities in it are links: the mouse on one shows
  the game's tooltip for it. The leader or an assistant sends it to the group's chat with **Share to chat**, in five
  lines. The game can keep addons out of chat during a boss fight, so share it before the pull. The texts come with
  the addon; the site has no say in them.
- Item tooltips say who reserved an item and who it is held for.
- The **Loot** tab shows each item that dropped as one row: its icon and name, with the game's own tooltip under the
  mouse, who reserved it, how its roll stands, and its buttons. An item that was handed out leaves the list and
  joins **Handed out tonight**. A leader starts a roll: only the players who reserved the item count (anyone, when
  nobody reserved it), a player's first roll counts, ties are rolled again. A roll closes
  after 20 seconds, or as soon as every player who reserved the item (or tied) has rolled. A master looter hands the item
  over with one click; otherwise the leader trades it.
- When the leader or an assistant is the **master looter**, the Loot tab offers **Hand out this loot** for the loot
  that is open. One click, and its items are rolled for one after the other and each goes to its winner; a held item
  goes to its player without a roll. It stops when the loot is settled or the loot window closes, and the next boss
  waits for its own click. `/rn auto` makes it always on, so every loot you open is handed out with no click at all,
  and turns that off again. It is off at first.
- The addon hands an item out by itself only when your own choices led there, because a hand-over cannot be undone:
  - It follows only a plan **you pasted yourself**. With a plan that was sent over the raid, loot is rolled for and
    handed out by your clicks as before. A plan you pasted is never replaced by one that is sent; paste a newer one.
  - A roll's result gives its item once, and only on the corpse it was rolled for. A result from before a reload, or
    one that cannot be shown to be of this corpse, waits for **Give to ...**.
  - A held item goes out once for a corpse. A second copy waits for your click.
  - An item the game does not hand over within a few seconds is not tried again. The addon says so once, and you give
    it by click.
  - Always on, an item the plan says nothing about is rolled for only on the loot of a boss of your plan that just
    died. On a chest or a trash mob it waits for your click. Reserved and held items are handled wherever they drop.
  - What it cannot settle stays with you: items for sale, items nobody rolled for, ties after two more rolls, and
    winners who are not one player of the raid. It starts no roll while `/rn quiet` keeps rolls out of raid chat.
- Everything is recorded without anyone doing anything: who was in the group and when, each boss fight, who was dead at
  the end, ready checks (flask and food), the game's own damage and healing totals, and who got which item.
- Deaths are counted for each boss fight, wipes and kills alike: how often each player died. Someone who is brought
  back and dies again counts twice. A hunter feigning death does not count, and neither do pets. The count comes from
  the game's damage meter, or from the game's death events when the meter does not list deaths. `/rn check` says
  which one your client offers in the row **Deaths in boss fights**. Who was dead when a fight ended is never used
  as a count. When the game offers no way to count, or hides a death during a fight, the report has no deaths for
  that fight and the site shows none.

**After the raid.** `/rn report`, copy, and paste it into the same **Addon** drawer on the raid's page. The site shows
what the report would change, and saves it when you agree: attendance for the players who were meant to play, and the loot.

**Before your first raid.** `/rn test` starts test mode: a tour of a raid night on a pretend raid, alone. It tells you
in one sentence what you are looking at and what to press. Nothing of it reaches the game or your saved data. See [Install and commands](install-and-commands.md#test-mode).

## What it does not do

- It does not talk to the internet. Addons cannot; text you copy is the only thing that moves.
- It does not read fights live. This client hides combat values from addons during a boss fight, so the addon reads the
  game's own meter a few seconds after the fight ends.
- It does not choose who gets loot. The plan you pasted and the highest roll do. The addon follows them when you click
  **Hand out this loot**, or for every loot once you turned that on with `/rn auto`.
- Flask and food are recognised by their English buff names. In another language the report says nothing about
  preparation.
