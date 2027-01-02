import { plural } from "@/lib/format/format";

import { COPY } from "@/features/raid/components/CallPlayersDialog/CallPlayersDialog.constants";
import type { IPlayerCall } from "@/features/raid/components/CallPlayersDialog/CallPlayersDialog.types";

const players = (count: number) => plural(count, "player", "players");

export function missingText(raidName: string, call: IPlayerCall): string {
  return call.missing === null
    ? COPY.filled
    : `${raidName} is missing ${call.missing}.`;
}

/** Who would be asked, and who was asked a short while ago. Null when nothing is missing. */
export function whoText(call: IPlayerCall): string | null {
  if (call.missing === null) {
    return null;
  }

  const were = call.asked === 1 ? "was" : "were";
  const asked =
    call.asked === 0 ? "" : ` ${players(call.asked)} ${were} asked already.`;

  if (call.players === 0) {
    return `${COPY.nobody}${asked}`;
  }

  return `${players(call.players)} can fill ${
    call.players === 1 ? "one of these places and has" : "these places and have"
  } not answered yet.${asked}`;
}

export function submitText(call: IPlayerCall | undefined): string {
  return call === undefined || call.players === 0
    ? COPY.title
    : `Ask ${players(call.players)}`;
}

export function askedText(count: number): string {
  return count === 1
    ? "1 player is asked on Discord."
    : `${String(count)} players are asked on Discord.`;
}
