import type { ReactNode } from "react";

import type { IPlayerProfile } from "@/lib/character/Character.types";

export interface IProfileHeadProps {
  profile: IPlayerProfile;
  /** Actions shown under the heading; the page puts them in the hero. */
  tools?: ReactNode;
  /** h1 on a page, h2 in a drawer. */
  as?: "h1" | "h2";
  id?: string;
}

/** The words and pictures the heading draws, worked out from the profile and the spec names. */
export interface IProfileHeadView {
  avatarUrl: string | null;
  nameColour: string;
  drawerLine: string;
  heroClassLine: string;
  heroLine2: string;
  coverArt: string;
  /** What the player wrote: "Goes by" their real name, then the line about themselves. */
  saying: {
    goesBy: string | null;
    joiner: string;
    about: string | null;
  } | null;
}

/** The profile fields the heading is worked out from. */
export type ProfileHeadSource = Pick<
  IPlayerProfile,
  | "cls"
  | "spec"
  | "secondSpec"
  | "region"
  | "faction"
  | "cover"
  | "realName"
  | "about"
>;
