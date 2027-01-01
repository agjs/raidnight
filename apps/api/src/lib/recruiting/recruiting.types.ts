import { type CLASSES } from "../classes/classes.constants";
import { type Group } from "../roles/roles.types";
import { type LEVELS } from "./recruiting.constants";

export type ClassName = (typeof CLASSES)[number];

export type WantedLevel = (typeof LEVELS)[number];

/** One kind of player a community looks for: a class in one of the roles it can play. */
export interface IWanted {
  cls: ClassName;
  group: Group;
  level: WantedLevel;
}
