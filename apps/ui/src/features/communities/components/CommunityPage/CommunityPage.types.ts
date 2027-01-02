import type { IRichTextDoc } from "@/lib/rich-text/RichText.types";

import type { ICommunityPageBody } from "@/features/communities/Communities.types";

export interface ICommunityMissingView {
  kind: "missing";
  /** The list of communities, or the start page for a visitor, who cannot open the list. */
  back: { to: string; label: string };
}

/** What a visitor or member can do here. A visitor signs in first, so applying is a link for them. */
export type ICommunityAction =
  | { kind: "open"; href: string }
  | { kind: "asked" }
  | { kind: "signIn"; to: string }
  | { kind: "apply"; onApply: () => void };

export interface ICommunityFoundView {
  kind: "found";
  community: ICommunityPageBody;
  /** "45 members · 2.5 raids a week · raiding here since March 2026" */
  factsLine: string;
  back: { to: string; label: string } | null;
  action: ICommunityAction;
  discordUrl: string | null;
  contact: { name: string; colour: string } | null;
  aboutDoc: IRichTextDoc | null;
  settingsPath: string | null;
  lookingForPath: string | null;
  gameInvite: string | null;
  onCopyLink: (() => void) | null;
  showPlayers: boolean;
  applying: boolean;
  onCloseApply: () => void;
}

export type ICommunityPageView = ICommunityMissingView | ICommunityFoundView;
