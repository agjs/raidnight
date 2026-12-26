import { useCallback, useState } from "react";
import type { CSSProperties, MouseEvent, MouseEventHandler } from "react";

interface IHeldWidth<T extends HTMLElement> {
  /** The button's width when it was pressed, as its least width while it is busy. */
  held: CSSProperties | undefined;
  onPress: (event: MouseEvent<T>) => void;
}

/**
 * A busy button often says something shorter ("Opening Battle.net…"). So that it does not shrink and move what sits
 * beside it, the width it had when it was pressed is kept as its least width until it is no longer busy.
 */
export function useHeldWidth<T extends HTMLElement>(
  loading: boolean,
  onClick: MouseEventHandler<T>
): IHeldWidth<T> {
  const [width, setWidth] = useState<number | null>(null);

  const onPress = useCallback(
    (event: MouseEvent<T>) => {
      setWidth(event.currentTarget.getBoundingClientRect().width);
      onClick(event);
    },
    [onClick]
  );

  return {
    held: loading && width !== null ? { minWidth: width } : undefined,
    onPress
  };
}
