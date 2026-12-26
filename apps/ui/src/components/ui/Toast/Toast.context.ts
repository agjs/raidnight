import { createContext } from "react";

import type { IToastShow } from "@/components/ui/Toast/Toast.types";

/** Outside a provider the message goes nowhere, so a missing provider never throws. */
export const ToastContext = createContext<IToastShow>(() => undefined);
