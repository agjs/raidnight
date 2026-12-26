# Principles

The few rules behind every product decision.

- **Own the data.** The app reads loot, raids and players from our own database. Outside sources are
  used only by the tools in `tools/`, run by hand, to refresh the files in `data/`.
- **Less is more.** If the system can decide something, the player gets no control for it.
- **Discord DMs are the main interface for players.** The website shows more detail.
- **The screens are the live app.** Look and behaviour follow the rules in [look and feel](look-and-feel.md).
