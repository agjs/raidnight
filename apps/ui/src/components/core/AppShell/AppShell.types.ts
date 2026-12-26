import type { ClassName } from "@/lib/game/Game.types";

export interface IHomeCommunity {
  slug: string;
  name: string;
  crest?: string;
  leads: boolean;
  admin: boolean;
}

export interface IHudProps {
  home: IHomeCommunity | null;
  inside: boolean;
}

export interface IMeLinkProps {
  inside: boolean;
  href: string;
  firstName: string;
  cls: string;
  roleText: string;
  colour: string;
}

export interface ICharacterLike {
  firstName: string | null | undefined;
  cls: ClassName;
  spec: string;
}
