// The logo-only frame for the landing, sign-in, invitation and setup pages.
import { NavLink } from "react-router-dom";

import { SHELL_CLASS } from "@/components/core/AppShell/AppShell.constants";
import { useLogoLink } from "@/components/core/BareShell/BareShell.hooks";
import type { IScreenProps } from "@/components/core/Loading/Loading.types";
import { Screen } from "@/components/core/Loading/index";
import { RaidNightWords } from "@/components/core/RaidNightWords/RaidNightWords";

export function BareShell({ children }: IScreenProps) {
  const logo = useLogoLink();

  return (
    <div className={SHELL_CLASS.ui}>
      <header className={SHELL_CLASS.hud}>
        <NavLink
          className={SHELL_CLASS.logoBare}
          to={logo.to}
          aria-label={logo.label}
        >
          <RaidNightWords />
        </NavLink>
      </header>
      <Screen>{children}</Screen>
    </div>
  );
}

export default BareShell;
