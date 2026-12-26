// Small text helpers shared by the screens.

export function plural(count: number, one: string, many: string): string {
  return `${String(count)} ${count === 1 ? one : many}`;
}

/** "2 tanks · 5 healers · 13 damage", the line-up need of a boss. */
export function needText(need: {
  tanks: number;
  healers: number;
  damage: number;
}): string {
  return [
    plural(need.tanks, "tank", "tanks"),
    plural(need.healers, "healer", "healers"),
    `${String(need.damage)} damage`
  ].join(" · ");
}

export function formatInt(value: number): string {
  return Math.round(value).toLocaleString("en-US");
}

/** Lower-case role name for sentences: "tank", "ranged". */
/** How a count compares with what is needed: spare, exactly enough, or short. */
