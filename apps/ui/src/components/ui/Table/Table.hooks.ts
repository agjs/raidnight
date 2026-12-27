import { useEffect, useRef, useState } from "react";

/**
 * Whether a table runs on past the right edge of its frame. The frame fades out there while it does, so a column
 * that is out of view is not mistaken for the end of the table.
 */
export function useMoreToTheRight() {
  const ref = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);

  useEffect(() => {
    const frame = ref.current;

    if (!frame || typeof ResizeObserver === "undefined") {
      return undefined;
    }

    const read = () => {
      setMore(frame.scrollLeft + frame.clientWidth < frame.scrollWidth - 1);
    };

    const watch = new ResizeObserver(read);

    read();
    watch.observe(frame);

    // the table grows as its rows arrive, without the frame changing size
    if (frame.firstElementChild) {
      watch.observe(frame.firstElementChild);
    }

    frame.addEventListener("scroll", read, { passive: true });

    return () => {
      watch.disconnect();
      frame.removeEventListener("scroll", read);
    };
  }, []);

  return { ref, more };
}
