import { type IGroupPlan, type IPlaying } from "./groups.types";

// The plans kept: one request asks for the same line-up several times, and for a few line-ups one pin apart.
const KEPT = 256;

const plans = new Map<string, IGroupPlan>();

function treesText(player: IPlaying): string {
  return (player.trees ?? [])
    .map((tree) => `${tree.name}=${tree.points}`)
    .join(",");
}

// Everything the plan is worked out from, as one text: the same text always gives the same plan.
export function planKey(
  playing: readonly IPlaying[],
  pinned: ReadonlyMap<string, number>,
  minParties: number
): string {
  const players = playing
    .map((player) =>
      [
        player.id,
        player.role,
        player.cls ?? "",
        player.spec ?? "",
        treesText(player),
        pinned.get(player.id) ?? "",
      ].join("|")
    )
    .sort();

  return `${minParties};${players.join(";")}`;
}

// The plan for a key, worked out the first time and kept. The oldest plans are dropped when there are too many.
export function keptPlan(key: string, make: () => IGroupPlan): IGroupPlan {
  const found = plans.get(key);

  if (found !== undefined) {
    return found;
  }

  const plan = make();

  if (plans.size >= KEPT) {
    for (const oldest of [...plans.keys()].slice(0, KEPT / 2)) {
      plans.delete(oldest);
    }
  }

  plans.set(key, plan);

  return plan;
}
