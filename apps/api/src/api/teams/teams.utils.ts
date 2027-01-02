import { type ISplitPlayer, type SplitMode } from "./teams.types";
import { type TeamLetter } from "../raids";
import { GROUPS } from "../../lib/roles/roles.constants";
import { type Group, type Needs } from "../../lib/roles/roles.types";

/*
 * Who goes in which team when a raid is split, and what a team still misses. Pure, so the rules are tested alone.
 */

/** Everyone of a group, in the order they signed up. */
function ofGroup(
  players: readonly ISplitPlayer[],
  group: Group
): ISplitPlayer[] {
  return players.filter((player) => player.group === group);
}

/*
 * Fills Team A by role, first come first served, then gives its last places to whoever is left: damage first, so a
 * spare tank or healer goes to Team B, which needs them.
 */
function filledTeam(
  players: readonly ISplitPlayer[],
  size: number,
  needs: Needs
): Set<string> {
  const byRole = GROUPS.flatMap((group) =>
    ofGroup(players, group).slice(0, needs[group])
  ).slice(0, size);
  const chosen = new Set(byRole.map((player) => player.id));
  const spare = [...GROUPS]
    .reverse()
    .flatMap((group) => ofGroup(players, group))
    .filter((player) => !chosen.has(player.id))
    .slice(0, Math.max(0, size - chosen.size));

  return new Set([...chosen, ...spare.map((player) => player.id)]);
}

// Every other player of each role; an odd one goes to the smaller team.
function evenTeam(players: readonly ISplitPlayer[]): Set<string> {
  const teams: Record<TeamLetter, string[]> = { A: [], B: [] };

  for (const group of GROUPS) {
    const here: Record<TeamLetter, number> = { A: 0, B: 0 };

    for (const player of ofGroup(players, group)) {
      const ahead =
        here.A === here.B ? teams.A.length - teams.B.length : here.A - here.B;
      const letter: TeamLetter = ahead > 0 ? "B" : "A";

      here[letter] += 1;
      teams[letter].push(player.id);
    }
  }

  return new Set(teams.A);
}

// Puts a leader in the team they lead. Another player of their role goes the other way, so the teams stay as even.
function withLeader(
  inA: ReadonlySet<string>,
  players: readonly ISplitPlayer[],
  leads: { A: string | null; B: string | null },
  letter: TeamLetter
): Set<string> {
  const leader = players.find((player) => player.id === leads[letter]);
  const teamOf = (id: string): TeamLetter => (inA.has(id) ? "A" : "B");

  if (leader === undefined || teamOf(leader.id) === letter) {
    return new Set(inA);
  }

  const back = players.findLast(
    (player) =>
      player.group === leader.group &&
      teamOf(player.id) === letter &&
      player.id !== leads.A &&
      player.id !== leads.B
  );
  const [comes, goes] =
    letter === "A" ? [leader.id, back?.id] : [back?.id, leader.id];

  return new Set([
    ...[...inA].filter((id) => id !== goes),
    ...(comes === undefined ? [] : [comes]),
  ]);
}

/**
 * Who goes where: the ids in Team A, and everyone else in Team B. Whoever leads a team is in it. By hand nobody is
 * placed: the caller leaves everyone beside the teams.
 */
export function splitPlayers(
  players: readonly ISplitPlayer[],
  rules: {
    mode: Exclude<SplitMode, "hand">;
    size: number;
    needs: Needs;
    leads: { A: string | null; B: string | null };
  }
): Set<string> {
  const { mode, size, needs, leads } = rules;
  const shared =
    mode === "even"
      ? evenTeam(players)
      : filledTeam(
          players.filter((player) => player.id !== leads.B),
          size,
          needs
        );

  return withLeader(
    withLeader(shared, players, leads, "A"),
    players,
    leads,
    "B"
  );
}

/** The places a team has open, by role: what its bosses need, and damage for the rest of the raid's size. */
export function openPlacesOf(size: number, needs: Needs, have: Needs): Needs {
  const total = have.tank + have.healer + have.damage;
  const left = Math.max(0, size - total);
  const tank = Math.min(left, Math.max(0, needs.tank - have.tank));
  const healer = Math.min(left - tank, Math.max(0, needs.healer - have.healer));

  return { tank, healer, damage: left - tank - healer };
}
