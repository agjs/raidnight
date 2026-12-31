import { type LINEUP_ACTION } from "./lineup.schemas";
import { type Ask, type IPlace } from "./lineup.types";
import { ApiErrors } from "../../lib/errors";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { type IViewer } from "../../middleware/viewer.types";

type ILineupActionBody = typeof LINEUP_ACTION.static;

export function isLeader(viewer: IViewer): boolean {
  return viewer.role === ROLE.leader || viewer.role === ROLE.admin;
}

// A leader's full change, or only the group moves a helper may make.
export function askFrom(
  action: ILineupActionBody,
  leader: boolean
): Ask | IPlace {
  if (!leader && action.kind !== "group") {
    throw ApiErrors.forbidden("helpers can only move players between groups");
  }

  switch (action.kind) {
    case "move":
    case "bring":
      if (action.role === undefined) {
        throw ApiErrors.badRequest(`${action.kind} needs a role`);
      }

      return { kind: action.kind, role: action.role };
    case "group":
      if (action.party === undefined) {
        throw ApiErrors.badRequest("group needs a party number");
      }

      return { kind: "group", party: action.party, swapWith: action.swapWith };
    case "swap":
      if (action.with === undefined) {
        throw ApiErrors.badRequest("swap needs the other player");
      }

      return { kind: "swap", with: action.with };
    case "place":
      if (action.group === undefined) {
        throw ApiErrors.badRequest("place needs a row of the line-up");
      }

      return { kind: "place", group: action.group };
    case "sit":
    case "clear":
      return { kind: action.kind };
  }
}
