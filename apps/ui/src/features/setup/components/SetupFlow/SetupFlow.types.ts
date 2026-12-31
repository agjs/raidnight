import type { ICharacter } from "@/lib/character/Character.types";
import type { ISpec, RaidRole } from "@/lib/game/Game.types";
import type { IUsualSlot } from "@/lib/time/Time.types";

import type { ISetupNavView } from "@/features/setup/components/SetupNav/SetupNav.types";

export interface ISetupFlowProps {
  initial: ICharacter;
  specs: ISpec[];
  usual: IUsualSlot[];
  adding: boolean;
  /** The step the flow opens on. */
  startStep: number;
}

/** The body of the current step, with the handlers it needs already bound. */
export type ISetupStepBody =
  | {
      kind: "character";
      draft: ICharacter;
      specs: ISpec[];
      onChange: (character: ICharacter) => void;
      onReady: (ready: boolean) => void;
    }
  | { kind: "times"; usual: IUsualSlot[] }
  | {
      kind: "how";
      character: ICharacter;
      specName: string;
      role: RaidRole;
      usual: IUsualSlot[];
    };

export interface ISetupFlowView {
  eyebrow: string;
  title: string;
  art: string;
  body: ISetupStepBody;
  /** Null while the first step has nothing to go on to yet. */
  nav: ISetupNavView | null;
}

export interface ISetupFlowViewProps {
  view: ISetupFlowView;
}
