import type { IAssignedBuff } from "@/lib/raid/Raid.types";

import { COPY } from "@/features/raid/components/RaidBuffs/RaidBuffs.constants";
import type { IBuffProvider } from "@/features/raid/components/RaidBuffs/RaidBuffs.types";

/** "Blood Pact (if)": the name, marked when the buff runs only if the player has what it needs. */
export function buffLabel(buff: IAssignedBuff): string {
  return `${buff.name}${buff.needs === null ? "" : COPY.ifMark}`;
}

/** "no shaman" as a line of a tooltip: "No shaman." */
export function sentenceOf(text: string): string {
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
}

/** The quiet last lines of a buff's tooltip: what it needs, and that its talent was assumed. */
export function notesOf(buff: IAssignedBuff): string[] {
  return [
    buff.needs === null ? "" : `${COPY.needs}${buff.needs}.`,
    buff.assumed ? COPY.assumed : ""
  ].filter((note) => note !== "");
}

/** The players in two lists of about the same height, in line-up order: the first takes the odd one. */
export function halvesOf(providers: IBuffProvider[]) {
  const total = providers.reduce(
    (sum, provider) => sum + provider.runs.length,
    0
  );
  let seen = 0;
  const cut = providers.findIndex((provider) => {
    seen += provider.runs.length;

    return seen * 2 >= total;
  });

  return [
    { id: "first", providers: providers.slice(0, cut + 1) },
    { id: "second", providers: providers.slice(cut + 1) }
  ].filter((column) => column.providers.length > 0);
}
