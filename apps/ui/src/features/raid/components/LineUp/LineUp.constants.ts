export const COPY = {
  tank: "tank",
  tanks: "tanks",
  healer: "healer",
  healers: "healers",
  damage: "damage",
  tanksGroup: "Tanks",
  healersGroup: "Healers",
  damageGroup: "Damage",
  sitOut: "You sit out",
  back: "You are back",
  playPrefix: "You play ",
  finalLine:
    "This line-up is final: only a leader moves players now. An open place goes to the next player who says yes.",
  provisionalStart:
    "This line-up is provisional: it changes with every answer until ",
  provisionalEnd: ", then everyone is told their place."
} as const;

/*
 * The boss rail beside the line-up from 1000px up, one column below that. The frames inside are the shared Frame, so
 * a bigger raid makes them smaller from here, through their `uf` hook: in a 40-player raid they are lower and lose
 * their small text, and the plain ones (not the buttons a leader edits) get smaller type; in a 20-player raid a frame
 * sitting out (the one without a class colour in its style) loses its small text.
 */
export const GRID =
  "grid grid-cols-[1fr] items-start gap-x-12 gap-y-9 min-[1000px]:grid-cols-[200px_minmax(0,1fr)] min-[1000px]:gap-x-8 min-[1000px]:gap-y-0 [&.raid-s20_.uf:not([style])_small]:hidden [&.raid-s40_.uf]:min-h-[34px] [&.raid-s40_.uf_small]:hidden [&.raid-s40_div.uf]:text-[13px]";
