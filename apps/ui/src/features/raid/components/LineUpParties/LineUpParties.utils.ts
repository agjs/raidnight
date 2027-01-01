import type { RaidRole } from "@/lib/game/Game.types";
import type { IParty, IRosterPlayer } from "@/lib/raid/Raid.types";
import { noteFor } from "@/lib/raid/groups";
import { slotAt } from "@/lib/raid/groups.slots";

const PARTY_SIZE = 5;

/** The role a party member plays on the boss, falling back to their own when they have no place. */
function roleOn(player: IRosterPlayer, bossIndex: number): RaidRole {
  const slot = slotAt(player, bossIndex);

  return slot === "out" ? player.role : slot;
}

export function partyViewOf(
  party: IParty,
  players: IRosterPlayer[],
  bossIndex: number
) {
  const isFull = party.members.length >= PARTY_SIZE;

  return {
    number: party.number,
    effects: party.effects,
    memberIds: party.members,
    zoneKey: `g-${String(party.number)}`,
    target: { kind: "party" as const, number: party.number, full: isFull },
    slot: { number: party.number, full: isFull },
    members: party.members.flatMap((id) => {
      const player = players.find((candidate) => candidate.id === id);

      return player
        ? [
            {
              player,
              role: roleOn(player, bossIndex),
              note: noteFor(player, bossIndex)
            }
          ]
        : [];
    })
  };
}

/**
 * The number of the group a new player would start, or null: when a group still has room they go there, and a
 * raid whose groups are all there and full has no place left.
 */
export function nextGroupNumber(
  parties: IParty[],
  raidSize: number | undefined
): number | null {
  if (
    raidSize === undefined ||
    parties.some((party) => party.members.length < PARTY_SIZE) ||
    parties.length >= Math.ceil(raidSize / PARTY_SIZE)
  ) {
    return null;
  }

  return parties.length + 1;
}
