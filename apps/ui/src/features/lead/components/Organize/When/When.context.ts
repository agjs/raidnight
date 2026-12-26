// Hands the date picker's footer its state. The picker calls its footer with a close function, so the footer reads the rest from here.
import { createContext } from "react";

import type { IWhenFooterView } from "@/features/lead/components/Organize/Organize.types";

export const WhenContext = createContext<IWhenFooterView | null>(null);
