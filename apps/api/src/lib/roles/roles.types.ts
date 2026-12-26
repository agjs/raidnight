import { type GROUPS, type ROLES } from "./roles.constants";

export type Role = (typeof ROLES)[number];

export type Group = (typeof GROUPS)[number];

export type Needs = Record<Group, number>;
