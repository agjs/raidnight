// Admins only: people who asked to join from the community's page, with their characters and what they wrote.
import { cn } from "@/lib/classnames/cn";

import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";
import { RowName } from "@/components/ui/Row/index";

import {
  CALLOUT_CLASS,
  CALLOUT_ICON_CLASS,
  CALLOUT_META_CLASS,
  COPY,
  REQUEST_ROW_CLASS
} from "@/features/lead/components/JoinRequests/JoinRequests.constants";
import { useJoinRequestsView } from "@/features/lead/components/JoinRequests/JoinRequests.hooks";
import type {
  IJoinRequestItemProps,
  IJoinRequestRowsProps,
  IJoinRequestsViewProps
} from "@/features/lead/components/JoinRequests/JoinRequests.types";

function JoinRequestItem({ row, isPending }: IJoinRequestItemProps) {
  return (
    <div className={REQUEST_ROW_CLASS}>
      <span className='min-w-0 flex-1'>
        <RowName size='lg'>{row.nameLine}</RowName>
        <small className={CALLOUT_META_CLASS}>{row.charactersLine}</small>
        {row.messageLine !== null && (
          <small className={cn(CALLOUT_META_CLASS, "text-fg-soft italic")}>
            {row.messageLine}
          </small>
        )}
      </span>
      <Button variant='quiet' disabled={isPending} onClick={row.onDecline}>
        <Icon name='close' />
        {COPY.decline}
      </Button>
      <Button disabled={isPending} onClick={row.onAccept}>
        <Icon name='tick' />
        {COPY.accept}
      </Button>
    </div>
  );
}

function JoinRequestRows({ rows, isPending }: IJoinRequestRowsProps) {
  return rows.map((row) => (
    <JoinRequestItem key={row.id} row={row} isPending={isPending} />
  ));
}

export function JoinRequestsView({ view }: IJoinRequestsViewProps) {
  if (view === null) {
    return null;
  }

  return (
    <div className={CALLOUT_CLASS}>
      <span className={CALLOUT_ICON_CLASS}>
        <Icon name='players' />
      </span>
      <div className='min-w-0 flex-1'>
        <b className='block text-[15.5px]'>{view.headline}</b>
        <JoinRequestRows rows={view.rows} isPending={view.isPending} />
      </div>
    </div>
  );
}

export function JoinRequests() {
  const view = useJoinRequestsView();

  return <JoinRequestsView view={view} />;
}

export default JoinRequests;
