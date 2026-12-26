import { useEffect, useState } from "react";

import { permissionsOf } from "@/lib/community/permissions";
import { useSession } from "@/lib/session/Session.queries";

import { useToast } from "@/components/ui/Toast/index";

import { useSaveSettingsMutation } from "@/features/lead/Lead.settings.mutations";
import type { ILeaderSettings } from "@/features/lead/Lead.types";
import {
  COPY,
  FAIRNESS_RULES,
  OFFER_RULES
} from "@/features/lead/components/SettingsForm/SettingsForm.constants";
import type {
  ISettingsFormView,
  ISettingsRuleSpec,
  TLineUpKey,
  TSettingsNumberKey
} from "@/features/lead/components/SettingsForm/SettingsForm.types";
import {
  isDraftDirty,
  withLineUpSize
} from "@/features/lead/components/SettingsForm/SettingsForm.utils";

export function useSettingsForm(initial: ILeaderSettings): ISettingsFormView {
  const [draft, setDraft] = useState(initial);
  const { data: session } = useSession();
  const isAdmin = permissionsOf(session).changeRoles;
  const save = useSaveSettingsMutation();
  const toast = useToast();

  useEffect(() => {
    setDraft(initial);
  }, [initial]);

  const dirty = isDraftDirty(draft, initial);

  const setNumber = (key: TSettingsNumberKey) => (value: number) => {
    setDraft({ ...draft, [key]: value });
  };

  const setLineUpSize = (index: number, key: TLineUpKey) => (value: number) => {
    setDraft({
      ...draft,
      lineUps: withLineUpSize(draft.lineUps, index, key, value)
    });
  };

  const onSave = () => {
    save.mutate([draft], {
      onSuccess: () => {
        toast(COPY.savedToast);
      }
    });
  };

  const toRuleRow = (rule: ISettingsRuleSpec) => ({
    label: rule.label,
    hint: rule.hint,
    unit: rule.unit,
    value: draft[rule.key],
    onChange: setNumber(rule.key)
  });

  return {
    title: COPY.title,
    intro: COPY.intro,
    saveLabel: dirty ? COPY.save : COPY.saved,
    isSaveDisabled: !dirty || save.isPending,
    onSave,
    isAdmin,
    lineUps: draft.lineUps.map((lineUp, index) => ({
      label: lineUp.label,
      tanks: lineUp.tanks,
      healers: lineUp.healers,
      damage: lineUp.damage,
      onTanks: setLineUpSize(index, "tanks"),
      onHealers: setLineUpSize(index, "healers"),
      onDamage: setLineUpSize(index, "damage")
    })),
    fairness: FAIRNESS_RULES.map(toRuleRow),
    offers: OFFER_RULES.map(toRuleRow)
  };
}
