import type { CSSProperties } from "react";

import type { ClassName } from "@/lib/game/Game.types";
import type { IUsualSlot } from "@/lib/time/Time.types";

export interface IAccountProps {
  community: string;
}

export interface IAccountPlayView {
  label: string;
  disabled: boolean;
  onPlay: () => void;
}

export interface IAccountCharacterView {
  key: string;
  cls: ClassName;
  nameStyle: CSSProperties;
  firstName: string;
  surname: string;
  isVerified: boolean;
  detail: string;
  play: IAccountPlayView | null;
}

export interface IAccountToggleView {
  title: string;
  text: string;
  label: string;
  disabled: boolean;
  onToggle: () => void;
}

export interface IAccountView {
  community: string;
  characters: IAccountCharacterView[];
  allVerified: boolean;
  anyVerified: boolean;
  battlenetTitle: string;
  battlenetText: string;
  usualTimesText: string;
  /** The drawer that edits the usual raid times. Null until the times are loaded. */
  times: {
    usual: IUsualSlot[];
    isOpen: boolean;
    onOpen: () => void;
    onClose: () => void;
  } | null;
  sharing: IAccountToggleView | null;
  messages: IAccountToggleView | null;
  onSignOut: () => void;
  onLeave: () => void;
  isLeaving: boolean;
  onCloseLeave: () => void;
}
