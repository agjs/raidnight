import { classColour } from "@/lib/game/classes";
import type { IRaidPlan, IRosterPlayer } from "@/lib/raid/Raid.types";

import { COPY } from "@/features/raid/components/LineUpSummary/LineUpSummary.constants";
import type {
  ISummaryGroup,
  ISummaryName
} from "@/features/raid/components/LineUpSummary/LineUpSummary.types";

function nameOf(player: IRosterPlayer): ISummaryName {
  const name = player.isYou ? COPY.you : player.name;

  return {
    key: player.id,
    text: player.tentative === true ? `${name}${COPY.tentative}` : name,
    colour: player.isYou ? undefined : classColour(player.cls),
    isYou: player.isYou
  };
}

/** Everyone signed up, by what they play: tanks, healers, damage, then those waiting on standby. */
export function summaryGroups(
  plan: Pick<IRaidPlan, "players" | "bench">
): ISummaryGroup[] {
  const of = (title: string, players: IRosterPlayer[]): ISummaryGroup => ({
    key: title,
    title,
    count: players.length,
    names: players.map(nameOf)
  });
  const groups = [
    of(
      COPY.tanks,
      plan.players.filter((player) => player.role === "tank")
    ),
    of(
      COPY.healers,
      plan.players.filter((player) => player.role === "healer")
    ),
    of(
      COPY.damage,
      plan.players.filter(
        (player) => player.role === "melee" || player.role === "ranged"
      )
    ),
    {
      key: COPY.standby,
      title: COPY.standby,
      count: plan.bench.length,
      names: plan.bench.map((entry) => ({
        key: entry.id,
        text: entry.name,
        colour: classColour(entry.cls),
        isYou: false
      }))
    }
  ];

  return groups.filter((group) => group.count > 0);
}
