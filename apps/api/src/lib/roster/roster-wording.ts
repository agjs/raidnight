/*
 * The one wording for how full a raid is, used by the site and the bot. Before a roster exists,
 * "signed" means the players counted in. With a roster: `playing` are the rostered players who are
 * not benched, `benched` the rest. Past the raid size they swap between bosses.
 */
export function signedSentence(input: {
  size: number;
  signed: number;
  playing: number | null;
  benched: number;
}): string {
  if (input.playing === null) {
    return `${input.signed} signed for ${input.size} spots`;
  }

  const bench = input.benched > 0 ? `, ${input.benched} on the bench` : "";

  return input.playing > input.size
    ? `${input.playing} play and swap between bosses${bench}`
    : `${input.playing} of ${input.size} spots filled${bench}`;
}
