import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { useCalendar } from "@/lib/calendar/Calendar.queries";
import { useSaveCharacterMutation } from "@/lib/character/Character.mutations";
import type { ICharacter } from "@/lib/character/Character.types";
import { raidIdOf, raidOr } from "@/lib/raid/entry";

import { useToast } from "@/components/ui/Toast/index";

import {
  useFinishSetupMutation,
  useTimesLaterMutation
} from "@/features/setup/Setup.mutations";
import { COPY } from "@/features/setup/components/SetupFlow/SetupFlow.constants";
import type {
  ISetupFlowProps,
  ISetupFlowView,
  ISetupStepBody
} from "@/features/setup/components/SetupFlow/SetupFlow.types";
import {
  firstNameMissing,
  nextStep,
  previousStep,
  roleOfMain,
  showsNav,
  stepArt,
  stepEyebrow,
  stepTitle
} from "@/features/setup/components/SetupFlow/SetupFlow.utils";
import type { ISetupNavView } from "@/features/setup/components/SetupNav/SetupNav.types";

/** The step, the character being edited, and whether the first step is ready to go on from. */
export function useSetupProgress(initial: ICharacter, startStep: number) {
  const [step, setStep] = useState(startStep);
  const [draft, setDraft] = useState(initial);
  const [characterReady, setCharacterReady] = useState(false);

  // each step starts at its top, not where the last one was scrolled to
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  return { step, setStep, draft, setDraft, characterReady, setCharacterReady };
}

/**
 * Continue and Finish: saving the character on the first step, then the calendar at the end, or the raid the
 * player was on their way to when a raid link brought them here.
 */
export function useSetupActions(
  step: number,
  setStep: (update: (current: number) => number) => void,
  draft: ICharacter,
  adding: boolean
) {
  const navigate = useNavigate();
  const raidId = raidIdOf(useParams().raidId);
  const toast = useToast();
  const saveCharacter = useSaveCharacterMutation();
  const finishSetup = useFinishSetupMutation();
  const timesLater = useTimesLaterMutation();

  const goForward = () => {
    if (step !== 1) {
      setStep((current) => nextStep(current));

      return;
    }

    if (firstNameMissing(draft)) {
      toast(COPY.addFirstName);

      return;
    }

    saveCharacter.mutate([draft, adding], {
      onSuccess: () => {
        if (adding) {
          void navigate("/me");

          return;
        }

        setStep(() => 2);
      },
      onError: (err) => {
        toast(err.message);
      }
    });
  };

  const goBack = () => {
    setStep((current) => previousStep(current));
  };

  // the times step with no times set: the player says so themself, and is not asked again
  const later = () => {
    timesLater.mutate(undefined, {
      onSuccess: () => {
        setStep(() => 3);
      }
    });
  };

  const finish = () => {
    finishSetup.mutate(undefined, {
      onSuccess: () => {
        void navigate(raidOr(raidId, "/calendar"));
      }
    });
  };

  return { goForward, goBack, later, finish, toRaid: raidId !== null };
}

/** The view of the whole flow: the heading, the step's body, and the bar under it. */
export function useSetupFlow({
  initial,
  specs,
  usual,
  adding,
  startStep
}: ISetupFlowProps): ISetupFlowView {
  const progress = useSetupProgress(initial, startStep);
  const { data: calendar } = useCalendar();
  // the times as they are now: the editor on the times step saves them as the player changes them
  const hasTimes = (calendar?.usual ?? usual).length > 0;
  const { step, setStep, draft, setDraft, characterReady, setCharacterReady } =
    progress;
  const actions = useSetupActions(step, setStep, draft, adding);
  const body: ISetupStepBody = bodyForStep(step, {
    draft,
    specs,
    usual,
    onChange: setDraft,
    onReady: setCharacterReady
  });
  const nav: ISetupNavView | null = showsNav(step, characterReady)
    ? navFor(step, hasTimes, actions)
    : null;

  return {
    eyebrow: stepEyebrow(step, adding),
    title: stepTitle(step, adding),
    art: stepArt(step),
    body,
    nav
  };
}

interface IStepInputs {
  draft: ICharacter;
  specs: ISetupFlowProps["specs"];
  usual: ISetupFlowProps["usual"];
  onChange: (character: ICharacter) => void;
  onReady: (ready: boolean) => void;
}

function bodyForStep(step: number, inputs: IStepInputs): ISetupStepBody {
  if (step === 1) {
    return {
      kind: "character",
      draft: inputs.draft,
      specs: inputs.specs,
      onChange: inputs.onChange,
      onReady: inputs.onReady
    };
  }

  if (step === 2) {
    return { kind: "times", usual: inputs.usual };
  }

  return {
    kind: "how",
    character: inputs.draft,
    specName: specNameOf(inputs.specs, inputs.draft.spec),
    role: roleOfMain(inputs.specs, inputs.draft.spec),
    usual: inputs.usual
  };
}

function specNameOf(specs: ISetupFlowProps["specs"], spec: string): string {
  return specs.find((s) => s.id === spec)?.name ?? "";
}

function navFor(
  step: number,
  hasTimes: boolean,
  actions: ReturnType<typeof useSetupActions>
): ISetupNavView {
  return {
    onBack: step > 1 ? actions.goBack : null,
    forward: forwardFor(step, hasTimes, actions)
  };
}

function forwardFor(
  step: number,
  hasTimes: boolean,
  actions: ReturnType<typeof useSetupActions>
): ISetupNavView["forward"] {
  if (step === 3) {
    return { kind: "finish", toRaid: actions.toRaid, onClick: actions.finish };
  }

  return step === 2 && !hasTimes
    ? { kind: "later", onClick: actions.later }
    : { kind: "continue", onClick: actions.goForward };
}
