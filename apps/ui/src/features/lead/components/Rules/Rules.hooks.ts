import { useState } from "react";

import { permissionsOf } from "@/lib/community/permissions";
import type { IRichTextDoc } from "@/lib/rich-text/RichText.types";
import { useSession } from "@/lib/session/Session.queries";

import { useToast } from "@/components/ui/Toast/index";

import { useSaveRulesMutation } from "@/features/lead/Lead.settings.mutations";
import { useRules } from "@/features/lead/Lead.settings.queries";
import { COPY } from "@/features/lead/components/Rules/Rules.constants";
import type { IRulesView } from "@/features/lead/components/Rules/Rules.types";
import {
  changedTextOf,
  emptyLineOf,
  sentenceOf
} from "@/features/lead/components/Rules/Rules.utils";

/** The rules page: what members read, and for admins the editor that replaces it while they write. */
export function useRulesView(): IRulesView | undefined {
  const { data } = useRules();
  const { data: session } = useSession();
  const save = useSaveRulesMutation();
  const toast = useToast();
  const [draft, setDraft] = useState<IRichTextDoc | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  if (data === undefined) {
    return undefined;
  }

  const isAdmin = permissionsOf(session).settings;
  const communityName = session?.community?.name ?? COPY.fallbackCommunity;
  const rules = data.rules;

  const finish = () => {
    setIsEditing(false);
    setDraft(null);
  };

  const onStart = () => {
    setDraft(rules);
    setIsEditing(true);
  };

  const onSave = () => {
    if (draft === null) {
      return;
    }

    save.mutate([draft], {
      onSuccess: () => {
        toast(COPY.saved);
        finish();
      },
      onError: (err) => {
        toast(sentenceOf(err.message));
      }
    });
  };

  return {
    rules,
    isEditing,
    isAdmin,
    changedText:
      rules !== null && !isEditing ? changedTextOf(data.updatedAt) : null,
    showEdit: isAdmin && !isEditing && rules !== null,
    canWrite: isAdmin,
    emptyLine: emptyLineOf(isAdmin, communityName),
    isSaveDisabled: save.isPending || draft === null,
    onStart,
    onCancel: finish,
    onSave,
    onDraftChange: setDraft
  };
}
