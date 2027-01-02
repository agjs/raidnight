# Communities, members and raids

How the app decides who belongs where, and what a leader can change. The look and the screen behaviour are in
[design.md](design.md).

## Joining and signing in

- Anyone may sign in with Discord. A person belongs to communities.
- Signing in also adds the player to the Raid Night Discord server, when the server has one
  (`DISCORD_HOME_GUILD_ID`): Discord lets a bot message only people it shares a server with. A player who cannot be
  added, or says no, still signs in and uses the site. See "How the bot reaches players" in [design.md](design.md).
- Signing in through a community's invite link (`<PUBLIC_URL>/join/<code>`) joins it. Someone already signed in joins
  with one click on the same page.
- **A raid's own link is an invitation too.** While a raid is open (proposed or confirmed: not ended, not cancelled),
  its address (`<PUBLIC_URL>/c/<slug>/raid/<raidId>`, any tab of it, and the bot's `<PUBLIC_URL>/raid/<raidId>`) lets
  whoever holds it join the raid's community, an invite-only one included: the raid id cannot be guessed, so holding
  the link is the invitation. Signed in, they see the same invitation page as an invite link, saying it is an
  invitation to a raid; one press joins and opens the raid, through setup for someone with no character. Signing in
  from the link joins on the way. Every member can share it: "Copy raid link" on the raid's page.
- A raid link never brings back someone who was removed from the community or left it; they come back with the
  invite link or an admin's restore. Once the raid is ended or cancelled its link invites nobody.
- Someone who is not a member, and holds neither a working invite link nor the link of an open raid, is told nothing
  about a private community: every address under `/c/<slug>/…` shows "No such community".
- A join is kept in the audit log (`membership.joined`): by the invite link, or by a raid's link and which raid.
- A public community's page (`/communities/<slug>`) is open to everyone, signed in or not: it is the link to send to
  someone who might join. It shows who the community looks for, its description, the raids with a set time and the
  roles they still need, the raids played last, and how many of each class play there. It never holds a raid's id, which
  would let the reader join, and names nobody but the one leader who put their own character there to be whispered. A
  private community's page answers like one that does not exist.
- "Apply to play with us" on that page needs a Discord sign-in and a character, made on the spot by someone new. The
  person says what they can play, which evenings suit them and, if they like, something about themselves. Admins get a
  Discord message that names the person and never quotes what they wrote, read it on the Roster page and answer there.
  Accepting makes the person a member, playing the character they applied with.
- Leaders choose who the community looks for on "Who are you looking for?" (`/c/<slug>/looking-for`): each class in
  each role it can play is not looked for, welcome or wanted. The page says what the next raids are short of.
- The description and an application are formatted text: paragraphs, lists, bold and italic. The server keeps only
  those, as a tree and never as HTML, and refuses a text with too many characters or lines (`lib/rich-text`).
- Without a community, a person sees the list of communities, where they can start one or ask to join one.
- A community's pages are at `/c/<slug>/…`. The web app sends the slug with every request (`x-community`), and the
  server takes the caller's role from their membership there.
- An admin sees the invite link under Lead → Settings and replaces it, choosing whether the new link expires: never,
  7 days or 30 days (30 days by default).
- Platform owners are listed in `ADMIN_DISCORD_IDS`. They can list and close any community (`/api/platform/…`). That
  alone does not make them an admin of a community.

## Members

- **Removing a member** (admin only, Lead → Players → member): they are taken out of that community's upcoming raids
  through the drop-out service, which offers replacements. They need the invite link to come back; a raid's link
  does not let them in. They get one notice
  saying who removed them. Their past attendance stays. The last admin and yourself cannot be removed.
- **Restoring a removed member** (admin, Lead → Players → Removed): they sign in again as a member, without an invite.
- **Leaving** (Account → Leave the community): works like a removal, but no notice is sent and the decision says they
  left. The last admin cannot leave. They come back with an invite.

## Raids

- Leaders start a raid from Lead: pick the raid and length; the times are proposed.
- A leader of that raid or an admin can cancel it before it starts. Its soft reserves and holds stop counting and are
  kept with the cancel, each signed-in or rostered player gets one notice, and the decision records who cancelled.
  Cancelled raids are hidden from the calendar, the raid lists and the bot.
- A cancelled raid can be restored by its leader or an admin until it starts (Lead → Start time → Cancelled, for the
  next 14 days). It returns to the status it had, with its answers and line-up, and each player who was told gets one
  notice that it is back on. The kept soft reserves and holds come back, except those no longer valid: the player left
  the community, the item no longer drops there, the item is held, or the picks are over the raid's limit (the earliest
  are kept). A raid cancelled before reserves were kept has none to bring back.
- A raid is never cancelled by the planner. When a line-up settles critically short, the leaders are told once; the
  raid stays on unless a leader cancels it.

## Line-up groups

A leader's move of one player to another in-game group never moves anyone else. Only a move into a full group names one
player who swaps places with the mover. Every change is undoable as a whole.

## Priorities

"Prepared" and "Crafted" have no data source yet, so they are hidden and their weights count for nothing. The one place
that decides this is `NO_DATA_YET` in `apps/api/src/lib/priorities/priorities.constants.ts`.

## Tentative

A yes can be tentative: the player might come. It counts as a yes everywhere (the line-up, the fill, reserves), so
nothing else changes; the line-up draws the player's frame pale with a dashed edge. A player gives it with
"Tentative" on the raid page or on the bot's card, and makes it sure with "I can make it". A leader gives it for a
player when signing them up into an open place, and marks anyone signed up as tentative or sure from their menu in
the line-up. A tentative yes may overlap another raid, and taking it back is never a late cancel.

Once the line-up is settled, a player with a sure yes cannot make it tentative themself (it would dodge the late
cancel); a leader still can.
