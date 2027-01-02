/**
 * A few quiet words that say more when pointed at, focused or tapped: the note is the tooltip a name opens, drawn
 * over the page beside the label, inside the window. Its look is closed: no `className`, no `style`.
 */
import { createPortal } from "react-dom";

import { cn } from "@/lib/classnames/cn";

import { hintLabelVariants } from "@/components/ui/Hint/Hint.constants";
import { useHint } from "@/components/ui/Hint/Hint.hooks";
import type { IHintProps } from "@/components/ui/Hint/Hint.types";
import { TIP_CLASS } from "@/components/ui/Popover/Popover.constants";

export function Hint({ label, tone, title, children }: IHintProps) {
  const hint = useHint();

  return (
    <span
      ref={hint.rootRef}
      onPointerEnter={hint.onEnter}
      onPointerLeave={hint.onLeave}
    >
      <button
        ref={hint.labelRef}
        type='button'
        className={hintLabelVariants({ tone })}
        aria-expanded={hint.isOpen}
        aria-describedby={hint.isOpen ? hint.noteId : undefined}
        onClick={hint.onPress}
        onBlur={hint.onBlur}
      >
        {label}
      </button>
      {hint.isOpen &&
        createPortal(
          <span
            ref={hint.noteRef}
            role='tooltip'
            id={hint.noteId}
            className={cn(TIP_CLASS.box, TIP_CLASS.hover, TIP_CLASS.body)}
            style={hint.noteStyle}
          >
            {title !== undefined && (
              <span className={TIP_CLASS.name}>{title}</span>
            )}
            {children}
          </span>,
          document.body
        )}
    </span>
  );
}

export default Hint;
