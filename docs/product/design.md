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

## Communities

- A person signs in with Discord once. They can belong to several communities, each with its own role: admin, leader,
  helper or member. A person may use a different character in each.
- A community has its own pages, invite link, raids, presets and attendance. Nothing about a player's record in one
  community is shown in another.
- Raids: The Barrow Deeps (10 players), Hyjal Summit (20) and Onyxia's Lair (40).

## Availability and raid times

- Players set their usual times as days and times, to the quarter of an hour. The bot asks each week whether anything
  differs; a change applies to that week only.
- A raid has a start time and a length. A player counts as free only if their availability covers it.
- The system ranks the best few start times for a raid. A leader confirms one.

## Rosters

- The plan is per boss. Each boss has a line-up of tanks, healers and damage. Each player is, for each boss, a tank,
  a healer, damage, or sitting out.
- Sit-outs are assigned by the system and spread out. Players who are not in for a boss can ask to be added; a leader
  answers.
- Groups for the in-game raid are suggested per boss, and a leader can move anyone.
- Fairness rules combine per-player facts (recent time benched, attendance, roles they can fill, and optionally gear
  score and log results). A leader's priorities weight these facts for each raid. Presets cover the common stances, and
  a leader can change them.
- "Prepared" and "Crafted" have no data source yet and are hidden; they count for nothing.

## Dropped players

When a player drops out, a replacement is offered the spot by direct message, from the best-ranked eligible players,
one at a time or several at once depending on how close the raid is. Leaders are told when nobody is found. Each drop
is recorded as on time or late.

## Soft reserves

Players reserve up to a set number of items per raid, seeing only items their character can use. Reserves lock when the
raid starts. A leader sees who reserved what when loot drops.

## Attendance and the night's record

Players confirm attendance after the raid, and a leader can mark or correct anyone. The in-game addon can add the
night's record: [docs/addon/what-it-does.md](../addon/what-it-does.md).

## Game facts the planner uses

- Characters are identified by a first name and surname within a region, and by a faction. A community is one faction.
- Raids reset weekly. The planner does not offer a second run of the same raid to a character in the same reset week
  unless a leader allows it.
- Gear score uses the GearScoreLite formula the game's gear score addons use: each worn item's level, quality and
  slot. It is stored only when every worn item's level is known.

For what the app needs to run, see [development/running-the-app.md](../development/running-the-app.md).
