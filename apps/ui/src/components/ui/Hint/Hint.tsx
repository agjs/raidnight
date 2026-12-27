/**
 * A few quiet words that say more when pointed at, focused or tapped: the note opens under the nearest positioned
 * parent, across its width, so it never runs off a narrow screen. Its look is closed: no `className`, no `style`.
 */
import { HINT_LABEL, HINT_NOTE } from "@/components/ui/Hint/Hint.constants";
import { useHint } from "@/components/ui/Hint/Hint.hooks";
import type { IHintProps } from "@/components/ui/Hint/Hint.types";

export function Hint({ label, children }: IHintProps) {
  const hint = useHint();

  return (
    <span
      ref={hint.rootRef}
      onPointerEnter={hint.onEnter}
      onPointerLeave={hint.onLeave}
    >
      <button
        type='button'
        className={HINT_LABEL}
        aria-expanded={hint.isOpen}
        aria-describedby={hint.isOpen ? hint.noteId : undefined}
        onClick={hint.onPress}
        onBlur={hint.onBlur}
      >
        {label}
      </button>
      {hint.isOpen && (
        <span role='tooltip' id={hint.noteId} className={HINT_NOTE}>
          {children}
        </span>
      )}
    </span>
  );
}

export default Hint;
