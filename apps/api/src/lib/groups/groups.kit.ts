import { defaultSpec } from "../classes/classes";
import { type Role } from "../roles/roles.types";
import { POINTS_PER_ROW, TREE_OF_SPEC } from "./groups.constants";
import { EFFECTS } from "./groups.effects";
import {
  type Basis,
  type IBrought,
  type IEffect,
  type IGroupCharacter,
  type IPlaying,
  type ITalentTree,
} from "./groups.types";

const sameName = (left: string, right: string): boolean =>
  left.toLowerCase() === right.toLowerCase();

function pointsIn(trees: readonly ITalentTree[], tree: string): number {
  return trees.find((entry) => sameName(entry.name, tree))?.points ?? 0;
}

function topTree(trees: readonly ITalentTree[]): string | undefined {
  return trees.reduce<ITalentTree | undefined>(
    (top, tree) => (top === undefined || tree.points > top.points ? tree : top),
    undefined
  )?.name;
}

/*
 * The talent points of the spec a character plays: of its two talent sets, the one whose biggest tree is the
 * spec's tree. Null when the game has not told us, or when neither set is that spec.
 */
function treesFor(
  character: IGroupCharacter,
  spec: string
): readonly ITalentTree[] | null {
  const tree = TREE_OF_SPEC[character.cls]?.[spec];
  const set = (character.talents ?? []).find((candidate) => {
    const top = topTree(candidate.trees);

    return tree !== undefined && top !== undefined && sameName(top, tree);
  });

  return set?.trees ?? null;
}

function specFor(character: IGroupCharacter, role: Role): string {
  if (role === character.mainRole) {
    return character.spec;
  }

  if (role === character.secondRole && character.secondSpec !== null) {
    return character.secondSpec;
  }

  return defaultSpec(character.cls, role) ?? character.spec;
}

// A character in the role it plays on one boss, with the spec and the talent points that go with that role.
export function playingAs(
  id: string,
  role: Role,
  character: IGroupCharacter | undefined
): IPlaying {
  if (character === undefined) {
    return { id, role };
  }

  const spec = specFor(character, role);

  return {
    id,
    role,
    cls: character.cls,
    spec,
    trees: treesFor(character, spec),
  };
}

export function specOf(player: IPlaying): string | undefined {
  return player.cls === undefined
    ? undefined
    : (player.spec ?? defaultSpec(player.cls, player.role));
}

/*
 * Whether a player has a talent. The game gives the points per tree, not the single talents: too few points for the
 * talent's row is a certain no; enough points is taken as a yes for a talent its spec usually takes. Without
 * talent data the talent is assumed when it is usual for the spec played, and the plan says so.
 */
function talentBasis(
  effect: IEffect,
  spec: string | undefined,
  trees: readonly ITalentTree[] | null | undefined
): Basis | null {
  const { talent } = effect;

  if (talent === null) {
    return "known";
  }

  if (talent.typicalFor.length === 0) {
    return null;
  }

  if (trees === null || trees === undefined || trees.length === 0) {
    return spec !== undefined && talent.typicalFor.includes(spec)
      ? "assumed"
      : null;
  }

  return pointsIn(trees, talent.tree) >= (talent.row - 1) * POINTS_PER_ROW
    ? "points"
    : null;
}

// Every effect of the table this player can bring on this boss, in the table's order.
export function broughtBy(player: IPlaying): IBrought[] {
  const spec = specOf(player);

  return EFFECTS.flatMap((effect): IBrought[] => {
    if (
      effect.cls !== player.cls ||
      (effect.specs.length > 0 &&
        (spec === undefined || !effect.specs.includes(spec)))
    ) {
      return [];
    }

    const basis = talentBasis(effect, spec, player.trees);

    return basis === null ? [] : [{ effect, basis }];
  });
}
