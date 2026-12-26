import {
  type Tier,
  type Timing,
} from "../../lib/replacement/replacement.types";
import { type Role } from "../../lib/roles/roles.types";

/*
 * When a rostered player drops: the spot is offered to candidates in the order the drop engine gives, one
 * offer at a time or three at once close to the start. Every offer and skip is written to the decision record.
 */
export interface IDropRecord {
  title: string;
  rules: string[];
  role: Role;
  late: boolean;
  reshuffle: { name: string; from: Role; to: Role } | null;
  timing: Timing;
  candidates: {
    id: string;
    name: string;
    tier: Tier;
    reason: string;
    score: number;
  }[];
}
