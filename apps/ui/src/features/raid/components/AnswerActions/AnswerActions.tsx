import { cn } from "@/lib/classnames/cn";

import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

import {
  COPY,
  STATEMENT_CLASS,
  STATEMENT_ICON
} from "@/features/raid/components/AnswerActions/AnswerActions.constants";
import { useAnswerActions } from "@/features/raid/components/AnswerActions/AnswerActions.hooks";
import type { IAnswerActionsProps } from "@/features/raid/components/AnswerActions/AnswerActions.types";

export function AnswerActions(props: IAnswerActionsProps) {
  const view = useAnswerActions(props);

  return (
    <div className='mt-4 flex flex-wrap items-center gap-2'>
      {view.statement !== null && (
        <b
          className={cn(
            "mr-2 flex items-center gap-2 text-[16px] text-fg [text-shadow:0_1px_14px_rgba(0,0,0,.85)]",
            STATEMENT_CLASS[view.statement.tone]
          )}
        >
          <Icon name={STATEMENT_ICON[view.statement.tone]} />
          {view.statement.text}
        </b>
      )}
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
      {view.offersTentative && (
        <Button
          variant='steel'
          size='small'
          disabled={props.isPending || view.isTentativePending}
          onClick={view.onTentative}
        >
          {COPY.tentative}
        </Button>
      )}
      {view.offersSure && (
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
