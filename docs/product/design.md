# How the planner works

Raid Night plans raids for a WoW: Forever community that raids without fixed nights. Players answer the Discord bot in
direct messages; the website shows the detail. The planner does the sign-up, roster and swap work that organisers used
to do by hand in chat.

## Principles

- **Less is more.** If the system can decide something, the player gets no control over it.
- **Players answer by tapping.** Bot messages carry their answers as buttons. Typed replies are read into the same
  answers and shown back for confirmation before anything is saved.
- **Every automated decision has a reason.** Each decision records the candidates, their factor values and the rule that
  settled it, so a player can ask "why?" and get a concrete answer.
- **We own the data.** Players, attendance and loot live in our database. The running app calls no outside loot service.

## How the planner words things

Every text a person reads (a Discord card, a reply, a toast, a notice) follows one rule:
**count the usual, name only the exceptions, and never list more than three things.**

- One idea per line, and a line fits on one line of its surface: a toast, a card row, a menu row.
- A message does not repeat what its card already shows, and does not carry links the raid page has.
- Plain, short sentences. No exclamation marks, no emoji.

| Where                                  | Not this                  | This                                                                               |
| -------------------------------------- | ------------------------- | ---------------------------------------------------------------------------------- |
| Toast after a move over several bosses | one clause for every boss | `Oxhide heals on 8 bosses. Each is a tank short.`                                  |
| The same, one boss                     |                           | `Oxhide heals on Chillhowl. It is a tank short.`                                   |
| The same, some bosses short            |                           | `Oxhide heals on 8 bosses. 6 are a tank short.`                                    |
| The same, a few bosses short           |                           | `Oxhide heals on 8 bosses. Chillhowl and Amethrax are a tank short.`               |
| Weekly check, the same times each day  | seven identical rows      | `Every day · 22:00 to 02:00`                                                       |
| Weekly check, a week that differs      |                           | `Mon to Fri · 20:00 to 23:00`, `Sat and Sun · 14:00 to 23:00`                      |
| A player's place, on every boss        | all 13 boss names         | `You play: all 13 bosses`                                                          |
| A player's place, with sit-outs        |                           | `You play: 11 of 13 bosses`, `You sit out: Bandalar and Anara Chillwind`           |
| More than three sit-outs               |                           | `You sit out: 5 bosses`                                                            |
| Status reply                           | role, then 13 names       | `Hyjal Summit, Sunday 22:30. You are signed up as Ranged, on all 13 bosses.`       |
| A leader's moves, told to the player   | one message per move      | `Vexa Duskmere changed your place in Hyjal Summit. Your page has the new line-up.` |

An evening that runs past midnight is one span on the evening's day (`22:00 to 02:00`), not a piece on each
side of midnight. Fight guides are linked from each boss on the raid page, not from Discord messages. The detail
that a short line leaves out stays one step away: the raid page behind "Open the raid", or the tooltip of a menu row.

The lists are shortened in one place on each side, so no message writes its own: `apps/api/src/lib/words/words.ts`
for the server and the bot, `namesOrMore` in `apps/ui/src/lib/format/Text.utils.ts` for the web app.

## How the bot reaches players

The bot tells players about raids by direct message, and Discord delivers a bot's message only to someone who shares
a server with it. So the product has a Discord server of its own, and signing in adds the player to it. Nothing
happens in that server; it only makes players reachable.

The bot can reach a player when all three hold: they are in that server (or the install has none), they have not
switched the bot's messages off, and Discord did not refuse the latest message to them. One rule
(`apps/api/src/lib/reach/reach.ts`) answers it for every screen.

- **Nobody is unreachable without knowing it.** A player the bot cannot reach sees one line under the top bar on
  every page, with the reason and the one thing that fixes it: `The bot cannot message you on Discord yet.` and
  "Reconnect Discord", or `Allow direct messages from the Raid Night server.` and "Show me how". A player who
  switched the messages off themselves is not told again; their Account page says it.
- **A member from before** is sent through Discord's consent page once by the site, and comes back to the page they
  were on, query string included. If they say no they keep using the site, are not sent again, and see the line.
  The site never sends anyone while they are signing in or joining: not from the start page, sign-in, an invite
  link, a raid link's invitation or setup.
- **A leader sees the count** on the raid's page and in Organize until the raid starts:
  `The bot cannot reach 6 of 45 players.`, with the names one tap away, or the names themselves when there are
  three or fewer.
- **Failed news is not lost.** When a player becomes reachable, the latest news of each raid that has not started
  is sent after all, so they get today's raid card.

## Communities

- A person signs in with Discord once. They can belong to several communities, each with its own role: admin, leader,
  helper or member. A person may use a different character in each.
- People get into a community three ways: its invite link (admins have it), asking to join a public one, or the link
  of one of its open raids, which any member can copy from the raid's page (`Copy raid link`) or the address bar.
  The raid's link shows the invitation (`You are invited to a raid`) and one press joins and opens that raid. It
  stops inviting when the raid is ended or cancelled, and never lets a removed member back in. The rules are in
  [communities and raids](communities-and-raids.md).
- A community has its own pages, invite link, raids, presets and attendance. Nothing about a player's record in one
  community is shown in another.
- Raids: The Barrow Deeps (10 players), Hyjal Summit (20) and Onyxia's Lair (40).

## Sharing recipes in Crafting

Crafting normally shows recipes for the character a player uses in that community. Under Account, **Share recipes**
adds the recipes of their other characters in the same region to all their communities. **Stop sharing** turns this off again.
Each recipe lists a player once. When another character makes it, their first name follows the player's name in
parentheses. The link still opens the player's community profile.

## Crafting orders

On Crafting, a cart icon stays visible beside every recipe another member can make, including search results
and recommendations. Adding an item again increases the quantity. **Review cart** opens the list with a choice
of crafter for each recipe. A sole crafter is selected automatically.

The materials for each recipe and for the whole cart count full batches. If a recipe makes three at a time,
asking for four takes two batches. The cart flags missing material lists so players know when the total is partial.

The cart stays visible even when empty. Drafts belong to the character and community in this browser.
**Place orders** puts one request per recipe in **Orders → Requested**. Only the two players in that community
can see each order. The chosen crafter can open **Orders → To craft**, check materials, then decline or accept
and mark the work complete. Pending and accepted orders stay in the two active lists. Completed and declined
orders move to **Archived** for both players. A customer can have up to 50 open requests in a community.

The bot lists every item assigned to each crafter in a Discord DM, splitting long lists into numbered parts
when necessary. **Validate** and **Decline** apply to the item marked with an arrow. The arrow moves to the
next pending recipe while earlier decisions stay visible. The bot tells the customer when a crafter responds.
Messages link to Crafting and respect messaging preferences and quiet hours.
On acceptance, the customer is asked to mail materials to the character
who knows the recipe, including a shared alt. The crafter marks the work complete on the site.

## Availability and raid times

- Players set their usual times as days and times, to the quarter of an hour. The bot asks each week whether anything
  differs; a change applies to that week only. The bot's pickers offer whole hours first, and one more press moves
  the start or the end to any quarter of an hour.
- Without usual times the planner never counts a player free. So a member who has a character but no usual times is
  taken to the times step of setup once, until they set times or press "Set them later" (kept on that device).
- A raid has a start time and a length. A player counts as free only if their availability covers all of it, to the
  quarter of an hour: free from 22:15 fits a raid at 22:30, not one at 22:00.
- The system ranks the best few start times for a raid, on whole hours. A leader confirms one, on any quarter of an
  hour, and is told how many players are usually free for exactly that time.

## Rosters

- The plan is per boss. Each boss has a line-up of tanks, healers and damage. Each player is, for each boss, a tank,
  a healer, damage, or sitting out.
- Sit-outs are assigned by the system and spread out. Players who are not in for a boss can ask to be added; a leader
  answers. A yes is a leader's move like any other: it is made on the line-up the raid page shows and kept as pins.
- Groups for the in-game raid are suggested per boss, and a leader can move anyone.
- A leader can put a player in any role their class can play, whatever the player listed: a Priest who listed only
  shadow can be asked to heal, a Warrior cannot. The move says when the role is not one the player listed, and the
  player is told the role they are asked to play. The planner itself, replacements and start-time suggestions only
  ever use the roles players listed.
- Fairness rules combine per-player facts (recent time benched, attendance, roles they can fill, and optionally gear
  score and log results). A leader's priorities weight these facts for each raid. Presets cover the common stances, and
  a leader can change them.
- "Prepared" and "Crafted" have no data source yet and are hidden; they count for nothing.

## Dropped players

When a player drops out, a replacement is offered the spot by direct message, from the best-ranked eligible players,
one at a time or several at once depending on how close the raid is. Leaders are told when nobody is found. Each drop
is recorded as on time or late. The place that opens is the role the player held in the line-up, not the main role
of their character: the role they played on the most bosses, the earliest boss on a tie. Each candidate is offered it
in the role they listed themself in that group, so a Rogue takes a damage place as melee.

## A leader signs a player up

A leader can fill an open place in the line-up with a member who has not signed up: someone who said they will come
but cannot sign up right now. The leader presses the open place (a role, or a seat in an in-game group), picks the
member from a list they can search by name, and the member is signed up and plays there: in that role on that boss,
and on every other boss with a place open for it. It is the leader's call: any role the class can play, a gear bar
does not stop it, a player who said they can't make it becomes a yes, and a player removed from the raid is added
back. Only a yes to another raid at that time refuses it. The player is told on Discord who signed them up and in
which role, on their card for the raid, where "Can't make it" still works. Open offers for a place that is filled
this way are closed. It works until the raid is ended or cancelled, for leaders only.

## A leader removes a player from a raid

A leader can take a player out of one raid, from the player's menu in the line-up, and give a reason. The player is
then out of that raid entirely: no place on any boss, not on standby, not signed up. Their place opens the way it does
when a player drops out, but it is the leader's decision, so it is never a late cancel and never counts against the
player. The player is told on Discord which raid, who removed them and the reason, and reads the same on the raid's
page; they cannot sign themself back up. Their soft reserves and holds stop counting and are kept. The leaders see who
was removed, with the reasons, under the line-up, and any leader can add a player back: signed up again, reserves and
holds restored, and told on Discord. It works until the raid is ended or cancelled.

## The gear a raid asks for

A raid can ask for a minimum of gear, picked by a leader as one of three named steps (dungeon blues, 0.5 set or
equal, raid-geared) or none. Everyone sees what the raid needs. A player whose character is under it, or whose gear
is not on record, is not signed up by their own yes: they are told why, with their score and the raid's, and a leader
can let them in for that raid. Raising the bar drops nobody; the leaders see who is under it and decide. Replacement
offers go only to players the bar lets in. The steps, the numbers and each case are in [the gear bar](gear-bar.md).

## Soft reserves

Players reserve up to a set number of items per raid, seeing only items their character can use. Reserves lock when the
raid starts.

A raid's loot is every drop, not only the gear. A quest item, a bag, a mount, a recipe or a crafting material is
reserved and held like a piece of gear, by every class unless the item names some; it is never a suggestion, since it
is no upgrade. What the trash drops is the last section, `Trash`, after the bosses, and is reserved and held the same
way. Each side sees its own copy of an item the game has twice (the Head of Onyxia).

An item a raid's report records that the loot table lacks is kept for that raid from then on, under the boss it came
from, marked `Seen in a raid`, and can be reserved. It is kept only when the report ties it to a boss, it is rare or
better (or of a quality nothing we hold names), and it is not what an enchanter makes of gear.

Reserves are open: every member of the raid's community sees who reserved what, on the raid's Loot and reserves tab
under Reserves; leaders and helpers land there. It reads by boss (each reserved item and who reserved it, in the order they did, with held items and
items for sale) or by player (each player's picks, and who has picked nothing). Once reserves lock the tab opens on
it, and after the raid it stays as the record of how the reserves stood.

## Attendance and the night's record

Players confirm attendance after the raid, and a leader can mark or correct anyone. The in-game addon can add the
night's record: [docs/addon/what-it-does.md](../addon/what-it-does.md).

## A raid over several nights

A long raid is often not finished in one evening. Once a raid has started, and until the weekly reset, its leaders can
continue it on another night. The next night is a raid of its own with its own page, answers and line-up, and both
pages link to each other.

- The leader says which bosses are down and picks the evening. What the night's report or log recorded is filled in
  already. A raid still being played ends when its next night is planned.
- The next night shows only the bosses left to fight, and says how many are already down. Nobody is planned on a dead
  boss and its loot is not offered.
- The evenings are ranked by who was there, not by the whole community, and none is offered after the reset.
- Whoever was there is asked first, for a day, or for half the time left when the next night is closer than two days.
  If places are still open then, everyone else is asked, and only then is the raid posted in the community's channel.
  A next night that is moved to another time asks everyone at once.
- Whoever was there keeps their place ahead of anyone else who says yes, and the gear the raid asks for does not turn
  them away. "Was there" means a place in the line-up or a mark as having come, without those marked as absent.
- Their soft reserves and the items held for them come along, unless the item can no longer drop or they won it. A
  reserve on a dead boss is free to use again.
- A leader who does not want to wait can press "Ask for players" on the next night, as on any raid (below). Everyone is
  asked from then on, and the raid is posted in the channel.
- A raid is continued once. Cancelling the next night makes room for another, which is also how a boss marked down by
  mistake is put right.

## A raid in two teams

When more players sign up than a raid has places, its leaders can split it in two teams. The raid page says so ("15
signed up for 10 places") with the button beside it; a raid with room has the same button among its tools. Each team
is a raid of its own, with its own page, line-up, loot, reserves, addon plan and reminders.

- The leader chooses how the players are shared. "Fill Team A first" gives Team A a full raid by role, in the order
  people signed up; "Even teams" shares out each role; "By hand" starts with two empty teams.
- Team B raids at the same time, and everyone keeps their answer, or at another time, and the yes of its players is
  tentative until they say so. It can have another leader. Its missing players can be asked for at once.
- "Both teams" shows the teams side by side. A leader puts any player in either team: by dragging, or by pressing a
  player and then the place, another player to swap with, or another role. A member who has not signed up can be
  picked too, and is signed up by it.
- Nothing is refused for being unbalanced. A team with more players than places says so, and the planner shares the
  bosses out. In a team that fits, everyone plays every boss.
- A player left out of both teams waits on standby and keeps their yes. A player is in one team at a time.
- Soft reserves and held items go along with a player. Players are told on Discord which team they are in ten minutes
  after the leader's last move, so arranging sends one message and not one for every move.
- "Back to one team" puts everyone in Team A again and takes Team B off the calendar, until either team has started.

## Asking for the players a raid misses

While a confirmed raid is ahead and misses players, its leaders have an "Ask for players" button on the raid page. It
says what is missing ("1 tank and 2 healers") and how many players would get the message before anything is sent.

- Asked is whoever can play a missing role, with their main role or a second one they switch to, and has not answered.
  Players who said no, who were taken out of the raid, or whose gear is under the raid's bar are left alone.
- The Discord message names the missing roles and has the usual buttons to answer. On a later night of a raid it also
  says which raid it continues. It is not sent when the places have filled or the player has answered meanwhile.
- Nobody is asked this way twice within 20 hours for the same raid.

## A raid in progress, and past raids

A raid that has started stays the raid on the Raids page, with its line-up, reserves, loot and the leader's tools,
until a leader ends it (End raid, on the raid's page and under Organize; a drawer asks first, because ending cannot
be undone). The planned length never ends it: raid nights run over. Once it has started nobody answers yes or no to it
any more. A raid that nobody ended is ended by the planner six hours after its planned end. Either way the
players in the line-up are then asked whether they came, and the next raid takes its place.

An ended raid keeps its page, read-only: the final line-up per boss, everyone's reserves, and how many played. Every
member finds past raids under the raid week (Past raids, newest first) and by the arrows on a raid's page, which step
through every raid in date order.

The **Record** tab of a raid's page is the night as the addon's report tells it, open to every member once the raid is
over or a leader has pasted the report: the night in one line, the bosses in the order they were fought (tries, kill
time, deaths), a table of damage and a table of healing, and the loot by boss with how each item was won. Choosing a
boss shows that boss's fights and loot. A player is in one table: with the healers when they healed more than they
hurt. DPS and HPS are the amount over the time the player was in the fights the game's meter measured, tries
included.

Deaths are how often a player died in the fights shown, wipes and kills alike, as the addon counted them during each
fight (`died` in the report). Who was down when a fight ended is never used as a count. A fight the addon could not
count deaths for has unknown deaths, which is not zero: when no fight shown counted them, the tab shows nothing about
deaths (no Deaths column, no deaths beside a boss); when only some did, the column is there and the small print says
"Deaths cover 11 of 12 fights.". A report from an addon older than 0.3.0 counted none.

Things that are not in the raid's loot table (crafting
materials, recipes, crystals) sit under one closed line, "Other items". The order of a table is by amount and
nothing more: the record never marks a player as good or bad. A past raid with a record says "Recorded" in the list
and opens on it.

## Game facts the planner uses

- Characters are identified by a first name and surname within a region, and by a faction. A community is one faction.
- Raids reset weekly, every raid at the same moment: Tuesday 15:00 UTC in the US, Wednesday 04:00 in Europe and
  Wednesday 23:00 in Korea and Taiwan. That is the schedule the game's makers have announced as their current plan
  (`lib/raid-nights`). Bosses stay dead until then, so a raid can be continued until then.
- A raid that asks for something to get in says so in a row above its tabs until it is over. For a quest chain (Onyxia's
  Lair) each player sees whether the game lists their last quest as finished, how many of the chain's quests are done
  when it does not, and that it could not be checked when their character was never read. The game's list updates when
  the character logs out; it is read daily, and the player can have it read again from the row.
- A player whose character the game says is not attuned cannot answer the raid, on the site or in Discord. That is
  decided on a reading made at that moment: when the game gives no answer, or the character was never read, the answer
  is taken. A leader can still place anyone.
- A raid's leaders see, under the line-up, which signed-up players cannot enter yet: those who are not attuned, and those
  who could not be checked. How far a player is stays with the player.
- Gear score uses the GearScoreLite formula the game's gear score addons use: each worn item's level, quality and
  slot. Item levels come from our own item table. A worn item the table does not know is counted as the average of
  the character's other items, and the number of such items is kept beside the score. The average item level is
  stored with it.

For what the app needs to run, see [development/running-the-app.md](../development/running-the-app.md).
