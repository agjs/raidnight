import { useSyncExternalStore } from "react";

import { isPhoneNow, isPhoneOnServer, onPhoneChange } from "@/lib/screen/phone";

/** True while the screen is as narrow as a phone; it follows the window as it is resized or turned. */
export function useIsPhone(): boolean {
  return useSyncExternalStore(onPhoneChange, isPhoneNow, isPhoneOnServer);
}
