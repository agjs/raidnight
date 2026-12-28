import { COPY } from "@/features/raid/components/RemovePlayerDialog/RemovePlayerDialog.constants";

/** What the leader reads once the player is out: that they were told, and that the place is offered on if it is. */
export function removedToast(name: string, offered: number): string {
  return `${name}${offered > 0 ? COPY.outAndOffered : COPY.out}`;
}
