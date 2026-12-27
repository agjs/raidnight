/*
 * Standing: where a player stands for a raid. Pure.
 * Rule: only a pressed yes gives a place. Usual hours are a forecast ("free": every quarter of an hour the raid covers
 * is a usual one, after this week's overrides), used to decide who is asked, never to sign anyone up.
 */
export interface ISpan {
  start: number;
  end: number;
}

export interface IOverride {
  start: number;
  end: number;
  available: boolean;
}

export type Answer = "in" | "out" | null;

// in / out: the player said so. free: has not answered, usual hours fit. busy: has not answered, they do not.
export type Standing = "in" | "out" | "free" | "busy";
