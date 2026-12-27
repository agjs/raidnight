import {
  factsFor,
  characterRows,
  raidDetail,
  raidNeeds,
  signupsFor,
  type RaidRow,
} from "../raids";
import { factorValues, gearRangeOf } from "../../lib/priorities/priorities";
import { requireValue } from "../../lib/collections/require";
import { groupOf } from "../../lib/roles/roles";
import { type Group, type Needs } from "../../lib/roles/roles.types";
import { nowMs } from "../../lib/time/now";
import { groupBy } from "../../lib/collections/group-by";

// How many counted players there are in each group, so a short group shows as needing more.
function countPerGroup(groups: Group[]): Needs {
  const byGroup = Object.fromEntries(groupBy(groups, (group) => group));

  return {
    tank: byGroup.tank?.length ?? 0,
    healer: byGroup.healer?.length ?? 0,
    damage: byGroup.damage?.length ?? 0,
  };
}

// The players who would count in the raid, each with the factor values the leader sees for them.
export async function candidatesOf(communityId: string, raid: RaidRow) {
  const { bosses } = await raidDetail(raid);
  const characters = await characterRows(communityId);
  const signups = await signupsFor(raid, characters);
  const counted = signups.filter((signup) => signup.counted);
  const facts = await factsFor(communityId, characters, nowMs());
  const needs = raidNeeds(bosses);
  const countByGroup = countPerGroup(
    counted.map((signup) => groupOf(signup.character.mainRole))
  );

  const factsOf = (characterId: string) =>
    requireValue(facts.get(characterId), "facts of a player");
  const gearRange = gearRangeOf(
    counted.map((signup) => factsOf(signup.character.id))
  );

  return counted.map((signup) => {
    const playerFacts = factsOf(signup.character.id);
    const group = groupOf(signup.character.mainRole);

    return {
      name: signup.character.firstName,
      factors: factorValues(
        {
          benched: playerFacts.benched,
          attended: playerFacts.attended,
          of: playerFacts.of,
          gear: playerFacts.gear,
          logs: playerFacts.logs,
          roleShort: countByGroup[group] < needs[group],
        },
        gearRange
      ),
    };
  });
}
