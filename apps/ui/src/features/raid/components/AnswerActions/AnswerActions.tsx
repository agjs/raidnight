import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

import { COPY } from "@/features/raid/components/AnswerActions/AnswerActions.constants";
import { useAnswerActions } from "@/features/raid/components/AnswerActions/AnswerActions.hooks";
import type { IAnswerActionsProps } from "@/features/raid/components/AnswerActions/AnswerActions.types";

export function AnswerActions(props: IAnswerActionsProps) {
  const view = useAnswerActions(props);
  const tentative = props.standing === "in" && props.tentative;

  return (
    <div className='mt-5 flex flex-wrap gap-2'>
      {view.isIn && (
        <Button variant='steel' size='small' onClick={props.onCantMakeIt}>
          <Icon name='out' />
          {COPY.cantMakeIt}
        </Button>
      )}
      {view.isAsked && (
        <Button
          variant='steel'
          size='small'
          disabled={props.isPending}
          onClick={props.onAnswerOut}
        >
          <Icon name='out' />
          {COPY.cantMakeIt}
        </Button>
      )}
      {!tentative && (
        <Button
          variant='steel'
          size='small'
          disabled={props.isPending || view.isTentativePending}
          onClick={view.onTentative}
        >
          {COPY.tentative}
        </Button>
      )}
      {!view.isSure && (
        <Button
          size='small'
          disabled={props.isPending || view.isTentativePending}
          onClick={props.onAnswerIn}
        >
          <Icon name='tick' />
          {view.joinLabel}
        </Button>
      )}
    </div>
  );
}

export default AnswerActions;
