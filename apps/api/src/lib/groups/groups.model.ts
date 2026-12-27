import { byId } from "../ids/ids";
import {
  COHESION_BASE,
  COHESION_HEALERS,
  COHESION_PER_HEALER,
} from "./groups.weights.constants";
import { ORDER } from "./groups.constants";
import { broughtBy, specOf } from "./groups.kit";
import { profilesOf, zoneOf, type Zone } from "./groups.profiles";
import { type IBrought, type IPlaying, type Profile } from "./groups.types";

// One player as the optimiser sees them. `index` is the place in the line-up sorted by role, then id.
export interface ISeated {
  player: IPlaying;
  index: number;
  profiles: Profile[];
  zone: Zone;
  brought: IBrought[];
  // two players with the same signature are interchangeable: swapping them changes nothing
  signature: string;
}

export interface IModel {
  players: ISeated[];
  // what a pair of party members who stand together is worth in this line-up
  pair: number;
}

export function byRoleThenId(left: IPlaying, right: IPlaying): number {
  const roleDifference = ORDER[left.role] - ORDER[right.role];

  return roleDifference === 0 ? byId(left.id, right.id) : roleDifference;
}

function signatureOf(player: IPlaying, brought: IBrought[]): string {
  return [
    player.role,
    player.cls ?? "",
    specOf(player) ?? "",
    ...brought.map((entry) => entry.effect.id),
  ].join("|");
}

// The line-up in a fixed order, with what each player brings and gains from. The same players give the same model.
export function modelOf(playing: readonly IPlaying[]): IModel {
  const players = [...playing].sort(byRoleThenId).map((player, index) => {
    const brought = broughtBy(player);

    return {
      player,
      index,
      profiles: profilesOf(player),
      zone: zoneOf(player),
      brought,
      signature: signatureOf(player, brought),
    };
  });
  const partyHealers = players.filter(
    (seated) =>
      seated.player.role === "healer" &&
      seated.brought.some((entry) => entry.effect.scoring === "cohesion")
  ).length;

  return {
    players,
    pair:
      COHESION_BASE +
      COHESION_PER_HEALER * Math.min(partyHealers, COHESION_HEALERS),
  };
}
