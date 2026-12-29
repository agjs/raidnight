import { Tab, Tabs } from "@/components/ui/Tabs/index";

import { COPY } from "@/features/raid/components/LineUpScope/LineUpScope.constants";
import { useLineUpScope } from "@/features/raid/components/LineUpScope/LineUpScope.hooks";
import type { ILineUpScopeProps } from "@/features/raid/components/LineUpScope/LineUpScope.types";

/** The switch in a move menu that says whether the move stays on this boss or runs on to the later ones. */
export function LineUpScope(props: ILineUpScopeProps) {
  const view = useLineUpScope(props);

  return (
    <div className='mx-1 mt-0.5 mb-2 border-b border-hairline pb-2'>
      <Tabs bar aria-label={COPY.label}>
        <Tab
          on={view.thisOn}
          aria-pressed={view.thisOn}
          onClick={props.onThisBoss}
        >
          {COPY.thisBoss}
        </Tab>
        <Tab
          on={view.laterOn}
          aria-pressed={view.laterOn}
          onClick={props.onLaterBosses}
        >
          {COPY.laterBosses}
        </Tab>
      </Tabs>
    </div>
  );
}

export default LineUpScope;
