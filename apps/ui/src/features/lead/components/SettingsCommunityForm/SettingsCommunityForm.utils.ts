import { isSameDoc } from "@/lib/rich-text/RichText.utils";

import type { ICommunitySettings } from "@/features/lead/Lead.types";
import { PUBLIC_NOTE } from "@/features/lead/components/SettingsCommunityForm/SettingsCommunityForm.constants";
import type {
  ICommunityDraft,
  TCommunitySaveInput
} from "@/features/lead/components/SettingsCommunityForm/SettingsCommunityForm.types";

/** Capitalises an error message and ends it with a full stop unless it already ends a sentence. */
export function toSentence(message: string): string {
  const capitalised = message.charAt(0).toUpperCase() + message.slice(1);

  if (/[.?!]$/.test(message)) {
    return capitalised;
  }

  return `${capitalised}.`;
}

/** True when the name in the form is a new, non-empty name. */
export function isRenamedTo(name: string, savedName: string): boolean {
  const trimmed = name.trim();

  return trimmed !== savedName && trimmed.length > 0;
}

/** True when the form differs from what is saved, so Save has something to send. */
export function isCommunityDirty(
  draft: ICommunityDraft,
  saved: ICommunitySettings
): boolean {
  return (
    isRenamedTo(draft.name, saved.name) ||
    draft.crest !== (saved.crest ?? "") ||
    !isSameDoc(draft.aboutDoc, saved.aboutDoc) ||
    draft.discordUrl !== (saved.discordUrl ?? "") ||
    draft.gameInvite !== (saved.gameInvite ?? "") ||
    draft.listed !== saved.listed
  );
}

/** Only the fields that changed go out: the name when renamed, the crest when one is picked. */
export function buildCommunitySavePayload(
  draft: ICommunityDraft,
  saved: ICommunitySettings
): TCommunitySaveInput {
  return {
    ...(isRenamedTo(draft.name, saved.name) ? { name: draft.name.trim() } : {}),
    aboutDoc: draft.aboutDoc,
    discordUrl: draft.discordUrl,
    gameInvite: draft.gameInvite,
    listed: draft.listed,
    ...(draft.crest !== "" ? { crest: draft.crest } : {})
  };
}

/** What the visibility choice means right now: it is reviewed by Raid Night before anyone outside sees the page. */
export function publicNote(
  listed: boolean,
  saved: Pick<ICommunitySettings, "listed" | "publicState">
): string {
  if (!listed) {
    return PUBLIC_NOTE.invitedOnly;
  }

  if (!saved.listed) {
    return PUBLIC_NOTE.saveToSubmit;
  }

  if (saved.publicState === "public") {
    return PUBLIC_NOTE.listed;
  }

  if (saved.publicState === "declined") {
    return PUBLIC_NOTE.declined;
  }

  return PUBLIC_NOTE.waiting;
}
