// A stable number for an id, so the same id always lands on the same pick from a list of pictures or emblems.
export function hashOf(id: string): number {
  return Array.from(id).reduce(
    (hash, character) => (hash * 31 + character.charCodeAt(0)) >>> 0,
    0
  );
}
