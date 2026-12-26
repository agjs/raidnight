import type { IProfileBodyContext } from "@/components/core/ProfilePage/ProfilePage.types";

export interface IProfileBodyProps extends IProfileBodyContext {
  /** The player's page (true) or the drawer beside the calendar (false). */
  full?: boolean;
}

export type IProfileBodyLayout = "page" | "drawer";
