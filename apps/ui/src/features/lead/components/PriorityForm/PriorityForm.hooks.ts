import { type ChangeEvent, useState } from "react";

import { useGearSteps } from "@/lib/raid/Raid.gear.queries";
import type {
  FactorKey,
  IMinimums,
  IPreset,
  IPriorities as PrioritiesData,
  Weights
} from "@/lib/raid/Raid.types";
import { clampWeight, presetMatching } from "@/lib/raid/priorities";

import { useToast } from "@/components/ui/Toast/index";

import {
  useDeletePresetMutation,
  useSavePresetMutation,
  useSetDefaultPresetMutation,
  useSetRaidPrioritiesMutation
} from "@/features/lead/Lead.presets.mutations";
import {
  COPY,
  WAIT_SPOTS_MAX
} from "@/features/lead/components/PriorityForm/PriorityForm.constants";
import type {
  IFactorView,
  IPresetView,
  IPriorityFormProps,
  IPriorityFormView
} from "@/features/lead/components/PriorityForm/PriorityForm.types";
import {
  aboutTextOf,
  namesText,
  optionalNumber,
  optionalNumberText,
  presetIconOf,
  previewRoster,
  valueTextOf
} from "@/features/lead/components/PriorityForm/PriorityForm.utils";

/** The weights, preset and minimums the leader is editing, and whether the save-as-preset dialog is open. */
export function usePriorityDraft(priorities: PrioritiesData) {
  const [weights, setWeights] = useState<Weights>(priorities.weights);
  const [presetId, setPresetId] = useState<string | null>(priorities.presetId);
  const [minimums, setMinimums] = useState<IMinimums>(priorities.minimums);
  const [isNaming, setIsNaming] = useState(false);

  return {
    weights,
    setWeights,
    presetId,
    setPresetId,
    minimums,
    setMinimums,
    isNaming,
    setIsNaming
  };
}

function buildPresetViews(
  presets: IPreset[],
  presetId: string | null,
  defaultPresetId: string,
  onPick: (preset: IPreset) => void
): IPresetView[] {
  return presets.map((preset) => ({
    key: preset.id,
    name: preset.name,
    about: aboutTextOf(preset.about),
    icon: presetIconOf(preset.id),
    isOn: presetId === preset.id,
    isDefault: preset.id === defaultPresetId,
    onPick: () => {
      onPick(preset);
    }
  }));
}

function buildFactorViews(
  factors: PrioritiesData["factors"],
  weights: Weights,
  onStep: (key: FactorKey, delta: number) => void
): IFactorView[] {
  return factors.map((factor) => ({
    key: factor.key,
    label: factor.label,
    about: factor.about,
    valueText: valueTextOf(weights[factor.key]),
    isOff: weights[factor.key] === 0,
    lessLabel: `${COPY.lessPrefix}${factor.label}`,
    moreLabel: `${COPY.morePrefix}${factor.label}`,
    onLess: () => {
      onStep(factor.key, -1);
    },
    onMore: () => {
      onStep(factor.key, 1);
    }
  }));
}

/** The whole priorities form: its presets, factors, minimums and the preview of who comes in. */
export function usePriorityForm({
  raidId,
  raidName,
  size,
  priorities,
  candidates
}: IPriorityFormProps): IPriorityFormView {
  const draft = usePriorityDraft(priorities);
  const setRaid = useSetRaidPrioritiesMutation();
  const setDefault = useSetDefaultPresetMutation();
  const deletePreset = useDeletePresetMutation();
  const savePreset = useSavePresetMutation();
  const toast = useToast();
  const { data: gearSteps } = useGearSteps();
  const { presets, factors, defaultPresetId } = priorities;
  const {
    weights,
    setWeights,
    presetId,
    setPresetId,
    minimums,
    setMinimums,
    isNaming,
    setIsNaming
  } = draft;
  const current = presets.find((preset) => preset.id === presetId) ?? null;

  const pick = (preset: IPreset) => {
    setWeights(preset.weights);
    setMinimums(preset.minimums);
    setPresetId(preset.id);
  };

  const step = (key: FactorKey, delta: number) => {
    const next = { ...weights, [key]: clampWeight(weights[key] + delta) };

    setWeights(next);
    setPresetId(presetMatching(next, presets));
  };

  const makeDefault = () => {
    if (current === null) {
      return;
    }

    setDefault.mutate([current.id], {
      onSuccess: () => {
        toast(`${current.name} is now your default.`);
      }
    });
  };

  const removeCurrent = () => {
    if (current === null) {
      return;
    }

    deletePreset.mutate([current.id], {
      onSuccess: () => {
        toast(`Deleted preset: ${current.name}.`);
      }
    });
  };

  const savePresetNamed = (name: string) => {
    savePreset.mutate([name, weights, minimums], {
      onSuccess: (saved) => {
        setPresetId(saved.id);
        setIsNaming(false);
        toast(`Saved preset: ${name}.`);
      }
    });
  };

  const onUse = () => {
    setRaid.mutate([raidId, presetId, weights, minimums], {
      onSuccess: () => {
        toast(`Priorities set for ${raidName}.`);
      }
    });
  };

  const onGearMinChange = (score: number | null) => {
    setMinimums({ ...minimums, gearMin: score });
  };

  const onNoShowsChange = (event: ChangeEvent<HTMLInputElement>) => {
    setMinimums({
      ...minimums,
      noShowsAllowed: optionalNumber(event.target.value)
    });
  };

  const onWaitSpotsChange = (event: ChangeEvent<HTMLInputElement>) => {
    setMinimums({ ...minimums, longestWaitSpots: Number(event.target.value) });
  };

  const preview = previewRoster(candidates, weights, size, presets, presetId);

  return {
    raidName,
    introText: `${String(size)}${COPY.intro}`,
    presets: buildPresetViews(presets, presetId, defaultPresetId, pick),
    isCustom: presetId === null,
    presetActions: {
      hasCurrent: current !== null,
      canMakeDefault: current !== null && current.id !== defaultPresetId,
      makeDefaultLabel:
        current === null
          ? ""
          : `${COPY.makeDefaultLead}${current.name}${COPY.makeDefaultTail}`,
      onMakeDefault: makeDefault,
      canDelete: current !== null && !current.builtIn,
      deleteLabel: COPY.deleteButton,
      onDelete: removeCurrent,
      onSaveAsPreset: () => {
        setIsNaming(true);
      }
    },
    factors: buildFactorViews(factors, weights, step),
    minimums: {
      gearSteps: gearSteps?.steps ?? [],
      gearMin: minimums.gearMin,
      noShowsText: optionalNumberText(minimums.noShowsAllowed),
      waitSpots: minimums.longestWaitSpots,
      waitMax: WAIT_SPOTS_MAX,
      onGearMinChange,
      onNoShowsChange,
      onWaitSpotsChange
    },
    minimumsLine: `${COPY.waitHintLead}${String(minimums.longestWaitSpots)}${COPY.waitHintTail}`,
    result: {
      hasAnyone: preview.comesIn.length + preview.benched.length > 0,
      raidName,
      comesInCount: preview.comesIn.length,
      comesInText: namesText(preview.comesIn),
      benchedCount: preview.benched.length,
      benchedText: namesText(preview.benched),
      compared: preview.compared,
      onUse
    },
    isNaming,
    onOpenNaming: () => {
      setIsNaming(true);
    },
    onCloseNaming: () => {
      setIsNaming(false);
    },
    onSavePreset: savePresetNamed
  };
}
