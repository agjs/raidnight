/**
 * One short message at the bottom of the screen, shown for a few seconds. A press on the message stays in it: it
 * is never a press "outside" a menu or a tooltip that is open on the page, so its action runs with those left open.
 */
import type { SyntheticEvent } from "react";

import { ToastContext } from "@/components/ui/Toast/Toast.context";
import { useToastNote } from "@/components/ui/Toast/Toast.hooks";
import type { IToastProviderProps } from "@/components/ui/Toast/Toast.types";

function keepPressInside(event: SyntheticEvent): void {
  event.stopPropagation();
}

export function Toast({ children }: IToastProviderProps) {
  const { show, view } = useToastNote();

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div
        className='fixed bottom-7 left-1/2 z-[60] w-max max-w-[90vw] -translate-x-1/2 rounded-app bg-ivory px-[18px] py-3 font-semibold text-ink shadow-[0_12px_32px_rgba(0,0,0,0.4)]'
        role='status'
        aria-live='polite'
        hidden={view.hidden}
        onMouseDown={keepPressInside}
        onPointerDown={keepPressInside}
      >
        {view.text}
        {view.action !== null && (
          <button
            type='button'
            className='ml-3.5 cursor-pointer border-0 bg-transparent p-0 [font-family:inherit] [font-size:inherit] [line-height:inherit] font-extrabold [color:inherit] underline'
            onClick={view.onAction}
          >
            {view.action.label}
          </button>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export default Toast;
