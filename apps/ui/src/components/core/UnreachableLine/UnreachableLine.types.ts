import type { IUnreachable } from "@/lib/reach/Reach.types";

export interface IUnreachableLineProps {
  /** The players the bot cannot message; undefined until the server has said. */
  reach: IUnreachable | undefined;
}
