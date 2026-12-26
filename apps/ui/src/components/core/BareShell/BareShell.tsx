// The logo-only frame for the landing, sign-in and setup pages.
import { NavLink, Outlet } from "react-router-dom";

import { SHELL_CLASS } from "@/components/core/AppShell/AppShell.constants";
import { useLogoLink } from "@/components/core/BareShell/BareShell.hooks";
import { RaidNightWords } from "@/components/core/RaidNightWords/RaidNightWords";

export function BareShell() {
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
      <main id='screen' className={SHELL_CLASS.screen}>
        <Outlet />
      </main>
    </div>
  );
}

export default BareShell;
