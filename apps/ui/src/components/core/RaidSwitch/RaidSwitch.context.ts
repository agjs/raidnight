import { createContext } from "react";

import type { IRaidSwitchPick } from "@/components/core/RaidSwitch/RaidSwitch.types";

export const RaidSwitchContext = createContext<IRaidSwitchPick | null>(null);

export const RaidSwitchProvider = RaidSwitchContext.Provider;
