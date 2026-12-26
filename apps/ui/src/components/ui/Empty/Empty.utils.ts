import type { ReactNode } from "react";

/** Whether a slot was filled. Empty strings, false and nothing leave the slot out, as the page did before. */
export function hasContent(node: ReactNode): boolean {
  if (node === undefined || node === null) {
    return false;
  }

  if (node === false || node === "") {
    return false;
  }

  return true;
}
