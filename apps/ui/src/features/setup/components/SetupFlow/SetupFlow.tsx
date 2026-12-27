/**
 * The three steps of the first-time flow under one painted heading. Each step's body comes from the hook already
 * bound to its handlers; this file only lays them out.
 */
import { CharacterStep } from "@/components/core/CharacterStep/index";
import { PageHero } from "@/components/core/PageHero/index";
import { Cap } from "@/components/ui/Cap/index";

import { HowStep } from "@/features/setup/components/HowStep/index";
import { useSetupFlow } from "@/features/setup/components/SetupFlow/SetupFlow.hooks";
import type {
  ISetupFlowProps,
  ISetupFlowViewProps,
  ISetupStepBody
} from "@/features/setup/components/SetupFlow/SetupFlow.types";
import { SetupNav } from "@/features/setup/components/SetupNav/index";
import { TimesStep } from "@/features/setup/components/TimesStep/index";

export function SetupFlowView({ view }: ISetupFlowViewProps) {
  return (
    <div className='mx-auto mt-[4vh] max-w-[880px] text-left max-[720px]:mt-0'>
      <PageHero art={view.art}>
        <Cap gap='sm'>{view.eyebrow}</Cap>
        <h1>{view.title}</h1>
      </PageHero>
      <SetupStepBody body={view.body} />
      {view.nav !== null && <SetupNav view={view.nav} />}
    </div>
  );
}

function SetupStepBody({ body }: { body: ISetupStepBody }) {
  if (body.kind === "character") {
    return (
      <CharacterStep
        draft={body.draft}
        onChange={body.onChange}
        specs={body.specs}
        onReady={body.onReady}
      />
    );
  }

  if (body.kind === "times") {
    return <TimesStep usual={body.usual} />;
  }

  return (
    <HowStep
      character={body.character}
      specName={body.specName}
      role={body.role}
      usual={body.usual}
    />
  );
}

export function SetupFlow(props: ISetupFlowProps) {
  const view = useSetupFlow(props);

  return <SetupFlowView view={view} />;
}

export default SetupFlow;
