/** What the toast says once the raid is ended: how many players were asked whether they came. */
export function endedText(asked: number): string {
  const word = asked === 1 ? "player" : "players";

  return `Raid ended. ${String(asked)} ${word} asked if they came.`;
}
