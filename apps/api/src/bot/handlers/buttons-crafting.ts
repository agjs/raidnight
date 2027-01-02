import { craftRequestOf, decideOrder } from "../../api/web";
import { ApiErrors } from "../../lib/errors";
import { uuidArg } from "../core/custom-id";
import { craftRequest } from "../messages/crafting";
import type { ButtonHandler } from "./button.types";
import { OUT_OF_DATE } from "./buttons.constants";
import { update } from "./reply";

export const handleCraftOrder: ButtonHandler = async ({
  first,
  second,
  third,
  player,
  deps,
}) => {
  const id = uuidArg(first);

  if (
    id === null ||
    third !== undefined ||
    (second !== "y" && second !== "n")
  ) {
    throw ApiErrors.conflict(OUT_OF_DATE);
  }

  const request = await craftRequestOf(id, player.id);

  if (!request) {
    throw ApiErrors.conflict(OUT_OF_DATE);
  }

  if (request.order.status !== "pending") {
    return update(craftRequest(request, deps.site));
  }

  await decideOrder(
    {
      id: player.id,
      communityId: request.order.communityId,
      communitySlug: request.slug,
    },
    id,
    second === "y" ? "accepted" : "declined"
  );
  const next = await craftRequestOf(id, player.id);

  if (!next) {
    throw ApiErrors.conflict(OUT_OF_DATE);
  }

  return update(craftRequest(next, deps.site));
};
