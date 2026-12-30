import { type REGIONS } from "./blizzard-client.constants";

export type Region = (typeof REGIONS)[number];

// What the rest of the code needs from Blizzard. Tests pass a fake with the same shape.
export interface IBlizzardApi {
  equipment: (
    region: Region,
    firstName: string,
    surname: string
  ) => Promise<unknown>;
  professions: (
    region: Region,
    firstName: string,
    surname: string
  ) => Promise<unknown>;
  /** Every quest the character has finished. */
  completedQuests: (
    region: Region,
    firstName: string,
    surname: string
  ) => Promise<unknown>;
  /** How talent points are spent in each spec. */
  specializations: (
    region: Region,
    firstName: string,
    surname: string
  ) => Promise<unknown>;
  /** The character's pictures. */
  media: (
    region: Region,
    firstName: string,
    surname: string
  ) => Promise<unknown>;
  /** Where an item's icon is. */
  itemMedia: (region: Region, itemId: number) => Promise<unknown>;
}
