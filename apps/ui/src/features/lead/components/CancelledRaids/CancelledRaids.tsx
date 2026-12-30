/*
 * Cancelled raids of the next 14 days, at the foot of the Raids page. A leader restores one from a drawer that says what comes
 * back: the players who were told get one notice, and the kept soft reserves and holds return.
 */
import { Button } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Icon } from "@/components/ui/Icon/index";
import { RowBox, RowMeta, RowName, RowText } from "@/components/ui/Row/index";

import {
  COPY,
  SECTION_STYLE
} from "@/features/lead/components/CancelledRaids/CancelledRaids.constants";
import { useCancelledRaidsView } from "@/features/lead/components/CancelledRaids/CancelledRaids.hooks";
import type {
  ICancelledRaidRowProps,
  ICancelledRaidRowsProps,
  ICancelledRaidsViewProps
} from "@/features/lead/components/CancelledRaids/CancelledRaids.types";
import { RestoreRaidDialog } from "@/features/lead/components/RestoreRaidDialog/index";

function CancelledRaidRow({ row }: ICancelledRaidRowProps) {
  return (
    <RowBox>
      <RowText>
        <RowName>{row.name}</RowName>
        <RowMeta>{row.startsLabel}</RowMeta>
      </RowText>
      <Button variant='steel' size='small' onClick={row.onRestore}>
        <Icon name='undo' />
        {COPY.restore}
      </Button>
    </RowBox>
  );
}

function CancelledRaidRows({ rows }: ICancelledRaidRowsProps) {
  return rows.map((row) => <CancelledRaidRow key={row.id} row={row} />);
}

export function CancelledRaidsView({ view }: ICancelledRaidsViewProps) {
  if (view === null) {
    return null;
  }

  return (
    <section style={SECTION_STYLE}>
      <Cap as='h3' gap='md' lead='section'>
        {COPY.heading}
      </Cap>
      <CancelledRaidRows rows={view.rows} />
      {view.restoring !== null && (
        <RestoreRaidDialog
          raid={view.restoring}
          onClose={view.onCloseRestore}
        />
      )}
    </section>
  );
}

export function CancelledRaids() {
  const view = useCancelledRaidsView();

  return <CancelledRaidsView view={view} />;
}

export default CancelledRaids;
