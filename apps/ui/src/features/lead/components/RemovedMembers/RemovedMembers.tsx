// Admins only: members the community removed, with a Restore that lets them sign in again as members.
import { Button } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Icon } from "@/components/ui/Icon/index";
import { RowBox, RowMeta, RowName, RowText } from "@/components/ui/Row/index";

import {
  COPY,
  SECTION_STYLE
} from "@/features/lead/components/RemovedMembers/RemovedMembers.constants";
import { useRemovedMembersView } from "@/features/lead/components/RemovedMembers/RemovedMembers.hooks";
import type {
  IRemovedMemberItemProps,
  IRemovedMemberRowsProps,
  IRemovedMembersViewProps
} from "@/features/lead/components/RemovedMembers/RemovedMembers.types";

function RemovedMemberItem({ row, isPending }: IRemovedMemberItemProps) {
  return (
    <RowBox>
      <RowText>
        <RowName>{row.name}</RowName>
        <RowMeta>{row.removedLine}</RowMeta>
      </RowText>
      <Button
        variant='steel'
        size='small'
        disabled={isPending}
        onClick={row.onRestore}
      >
        <Icon name='undo' />
        {COPY.restore}
      </Button>
    </RowBox>
  );
}

function RemovedMemberRows({ rows, isPending }: IRemovedMemberRowsProps) {
  return rows.map((row) => (
    <RemovedMemberItem key={row.userId} row={row} isPending={isPending} />
  ));
}

export function RemovedMembersView({ view }: IRemovedMembersViewProps) {
  if (view === null) {
    return null;
  }

  return (
    <section style={SECTION_STYLE}>
      <Cap as='h3' gap='md' lead='section'>
        {view.heading}
      </Cap>
      <RemovedMemberRows rows={view.rows} isPending={view.isPending} />
    </section>
  );
}

export function RemovedMembers() {
  const view = useRemovedMembersView();

  return <RemovedMembersView view={view} />;
}

export default RemovedMembers;
