import { useEffect } from "react";

import { go } from "@/lib/community/community";

/** A page load to another address, shown as nothing while it happens. */
export function Leave({ to }: { to: string }) {
  useEffect(() => {
    go(to);
  }, [to]);

  return null;
}
