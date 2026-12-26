/* A player asks a leader to be in for a boss they sit out. */
import { Button } from "@/components/ui/Button/index";
import { Dialog, DrawerFoot } from "@/components/ui/Dialog/index";
import { Icon } from "@/components/ui/Icon/index";
import { Row, RowMeta, RowName, RowText } from "@/components/ui/Row/index";

import { COPY } from "@/features/raid/components/RequestBossDialog/RequestBossDialog.constants";
import { useRequestBossRows } from "@/features/raid/components/RequestBossDialog/RequestBossDialog.hooks";
import type { IRequestBossDialogProps } from "@/features/raid/components/RequestBossDialog/RequestBossDialog.types";

export function RequestBossDialog(props: IRequestBossDialogProps) {
  const { onClose } = props;
  const rows = useRequestBossRows(props);

  const choices = rows.map((row) => (
    <Row key={row.index} onClick={row.handleAsk}>
      <RowText>
        <RowName>{row.name}</RowName>
        <RowMeta>
          {COPY.needs}
          {row.need}
        </RowMeta>
      </RowText>
      <Icon name='chevron' size={15} tone='dim' />
    </Row>
  ));

  return (
    <Dialog labelledBy='request-title' onClose={onClose}>
      <h2 id='request-title' className='mt-0 mb-1.5 flex-none pr-9 text-[24px]'>
        {COPY.title}
      </h2>
      {rows.length === 0 ? (
        <>
          <p className='flex-none leading-[1.6] text-fg-soft'>
            {COPY.inForAll}
          </p>
          <DrawerFoot>
            <Button onClick={onClose}>
              <Icon name='close' />
              {COPY.close}
            </Button>
          </DrawerFoot>
        </>
      ) : (
        <>
          <p className='flex-none leading-[1.6] text-fg-soft'>{COPY.satOut}</p>
          <div className='flex flex-none flex-col gap-2'>{choices}</div>
          <DrawerFoot>
            <Button variant='steel' onClick={onClose}>
              <Icon name='close' />
              {COPY.cancel}
            </Button>
          </DrawerFoot>
        </>
      )}
    </Dialog>
  );
}

export default RequestBossDialog;
