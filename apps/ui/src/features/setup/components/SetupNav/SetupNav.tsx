/**
 * The bar under a step: Back on the later steps, and Continue, "Set them later" on the times step while no
 * times are set, or the way into the calendar.
 */
import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

import { COPY } from "@/features/setup/components/SetupNav/SetupNav.constants";
import {
  type ISetupNavModel,
  useSetupNav
} from "@/features/setup/components/SetupNav/SetupNav.hooks";
import type {
  ISetupForwardView,
  ISetupNavProps
} from "@/features/setup/components/SetupNav/SetupNav.types";

const BAR =
  "flex flex-wrap items-center gap-2.5 justify-between mt-[26px] pt-[22px] border-t border-rule [&>button]:min-w-[160px] [&>button]:flex-[0_1_auto]";

function SetupForward({
  model,
  forward
}: {
  model: ISetupNavModel;
  forward: ISetupForwardView;
}) {
  if (model.isContinue) {
    return (
      <Button onClick={forward.onClick}>
        {COPY.next}
        <Icon name='open' />
      </Button>
    );
  }

  if (model.isLater) {
    return (
      <Button variant='steel' onClick={forward.onClick}>
        {COPY.later}
        <Icon name='open' />
      </Button>
    );
  }

  return (
    <Button onClick={forward.onClick}>
      <Icon name='calendar' />
      {model.finishLabel}
    </Button>
  );
}

export function SetupNav(props: ISetupNavProps) {
  const model = useSetupNav(props);
  const { view } = props;

  return (
    <div className={BAR}>
      {model.hasBack && view.onBack !== null ? (
        <Button variant='steel' onClick={view.onBack}>
          <Icon name='back' />
          {COPY.back}
        </Button>
      ) : (
        <span />
      )}
      <SetupForward model={model} forward={view.forward} />
    </div>
  );
}

export default SetupNav;
