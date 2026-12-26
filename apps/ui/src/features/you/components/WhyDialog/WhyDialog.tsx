import { Button } from "@/components/ui/Button/index";
import { Dialog, DrawerFoot } from "@/components/ui/Dialog/index";
import { Icon } from "@/components/ui/Icon/index";

import {
  COPY,
  TITLE_ID
} from "@/features/you/components/WhyDialog/WhyDialog.constants";
import { useWhyDialog } from "@/features/you/components/WhyDialog/WhyDialog.hooks";
import type {
  IWhyDialogProps,
  IWhyDialogView
} from "@/features/you/components/WhyDialog/WhyDialog.types";

const REC =
  "grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-3 mb-[26px] max-[700px]:grid-cols-2";

export function WhyDialogView({ view }: { view: IWhyDialogView }) {
  const numbersItems = view.numbers.map((n) => (
    <div key={n.label}>
      <div className='mb-1.5 text-[11px] font-extrabold tracking-[.12em] text-muted uppercase'>
        {n.label}
      </div>
      <div className='text-[38px] leading-none font-semibold tracking-[-0.04em] text-fg'>
        {n.value}
      </div>
    </div>
  ));

  const paragraphsItems = view.paragraphs.map((paragraph) => (
    <p key={paragraph}>{paragraph}</p>
  ));

  return (
    <Dialog labelledBy={TITLE_ID} onClose={view.onClose}>
      <h2 id={TITLE_ID}>{view.title}</h2>
      {paragraphsItems}
      {view.statusText !== null && (
        <p className='text-dim'>{view.statusText}</p>
      )}
      {view.hasNumbers && <div className={REC}>{numbersItems}</div>}
      <DrawerFoot>
        <Button onClick={view.onClose}>
          <Icon name='close' />
          {COPY.close}
        </Button>
      </DrawerFoot>
    </Dialog>
  );
}

export function WhyDialog(props: IWhyDialogProps) {
  const view = useWhyDialog(props);

  return <WhyDialogView view={view} />;
}

export default WhyDialog;
