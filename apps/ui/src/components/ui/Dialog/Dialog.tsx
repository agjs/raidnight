/*
 * A drawer that slides in from the right (every dialog in the app is one; a sheet from the bottom on a phone): focus moves inside and is trapped there, Escape and a click on the backdrop close it,
 * and focus returns to what opened it.
 */
import { Button } from "@/components/ui/Button/index";
import {
  DIALOG_CLASS,
  DRAWER_FOOT_CLASS,
  DRAWER_HEAD_CLASS
} from "@/components/ui/Dialog/Dialog.constants";
import { useDialog } from "@/components/ui/Dialog/Dialog.hooks";
import type {
  IDialogProps,
  IDrawerFootProps,
  IDrawerHeadProps
} from "@/components/ui/Dialog/Dialog.types";
import { Icon } from "@/components/ui/Icon/index";

export function Dialog({ labelledBy, onClose, children }: IDialogProps) {
  const { modal, panel, closeLabel } = useDialog(onClose);

  return (
    <div className={DIALOG_CLASS.modal} ref={modal}>
      <div
        ref={panel}
        className={DIALOG_CLASS.panel}
        role='dialog'
        aria-modal='true'
        aria-labelledby={labelledBy}
        tabIndex={-1}
      >
        <div className={DIALOG_CLASS.close}>
          <Button
            variant='ghost'
            size='icon'
            aria-label={closeLabel}
            onClick={onClose}
          >
            <Icon name='close' />
          </Button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** The title row of a drawer: its `h2` is set in the drawer's heading size, clear of the close button. */
export function DrawerHead({ children }: IDrawerHeadProps) {
  return <header className={DRAWER_HEAD_CLASS}>{children}</header>;
}

/** The action row at the foot of a drawer: it sticks to the foot and runs to the drawer's edges. */
export function DrawerFoot({ children }: IDrawerFootProps) {
  return <div className={DRAWER_FOOT_CLASS}>{children}</div>;
}

export default Dialog;
