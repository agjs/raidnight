import type { MouseEvent } from "react";

/**
 * A press on a tool must not take the focus out of the text: the caret stays where it is.
 */
export function useKeepFocusOnPress(): (
  event: MouseEvent<HTMLButtonElement>
) => void {
  return (event) => {
    event.preventDefault();
  };
}
