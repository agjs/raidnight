import { useNavigate } from "react-router-dom";

import { pathOf } from "@/features/raid/components/RaidPage/RaidPage.utils";
import {
  COPY,
  ICONS
} from "@/features/raid/components/TeamSwitch/TeamSwitch.constants";
import type { ITeamSwitchProps } from "@/features/raid/components/TeamSwitch/TeamSwitch.types";

export function useTeamSwitch({ teams, isBoth, keepsLoot }: ITeamSwitchProps) {
  const navigate = useNavigate();
  const here = teams.letter === "A" ? teams.a : teams.b;

  const open = (raidId: string, tab: "teams" | "lineup" | "loot") => () => {
    void navigate(pathOf(raidId, tab));
  };

  const tab = keepsLoot ? "loot" : "lineup";

  return [
    {
      label: COPY.both,
      icon: ICONS.both,
      isOn: isBoth,
      onSelect: open(here, "teams")
    },
    {
      label: COPY.a,
      icon: ICONS.team,
      isOn: !isBoth && teams.letter === "A",
      onSelect: open(teams.a, tab)
    },
    {
      label: COPY.b,
      icon: ICONS.team,
      isOn: !isBoth && teams.letter === "B",
      onSelect: open(teams.b, tab)
    }
  ];
}
