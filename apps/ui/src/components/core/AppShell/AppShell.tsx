/*
 * The frame for a community's pages: the top bar, the verify line for a new character, and the page. It also says
 * what a Battle.net sign-in came back with, whichever page the player returns to.
 */
import { Outlet } from "react-router-dom";

import {
  useAccountCharacter,
  useAccountSession
} from "@/hooks/useAccount.hooks";

import { SHELL_CLASS } from "@/components/core/AppShell/AppShell.constants";
import { useRememberCommunity } from "@/components/core/AppShell/AppShell.hooks";
import {
  homeOfSession,
  needsVerifyLine
} from "@/components/core/AppShell/AppShell.utils";
import { Hud } from "@/components/core/AppTopBar/AppTopBar";
import { VerifyLine } from "@/components/core/VerifyLine/VerifyLine";
import { useVerifyOutcome } from "@/components/core/VerifyLine/VerifyLine.hooks";

export function Shell() {
  const session = useAccountSession();
  const character = useAccountCharacter();

  useRememberCommunity(session?.community?.slug);
  useVerifyOutcome();

  if (!session || !character) {
    return null;
  }

  const home = homeOfSession(session);

  return (
    <div className={SHELL_CLASS.ui}>
      <Hud home={home} inside />
      {needsVerifyLine(home, character.firstName, character.verified) && (
        <VerifyLine />
      )}
      <main id='screen' className={SHELL_CLASS.screen}>
        <Outlet />
      </main>
    </div>
  );
}

export default Shell;
