import type { IPlayerProfile } from "@/lib/character/Character.types";

import type { IProfileBodyContext } from "@/components/core/ProfilePage/ProfilePage.types";

export interface IProfileProfessionsProps extends IProfileBodyContext {
  game?: IPlayerProfile["game"];
  /** On the player's page the section label and the rows are spaced differently than in the drawer. */
  onPage?: boolean;
}

/** One recipe group a profession brings to a raid, such as flasks or food. */
export interface IProfessionBring {
  key: string;
  label: string;
  title: string;
  count: number;
  word: string;
}

/** One profession row: its name and level, what it makes, and what it brings to the raid. */
export interface IProfessionRow {
  name: string;
  skill: string | null;
  makes: string;
  brings: IProfessionBring[];
}
