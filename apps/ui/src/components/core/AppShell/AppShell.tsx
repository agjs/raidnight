/*
 * The frame for a community's pages: the top bar, one line for a player the bot cannot reach or whose character is
 * not verified yet, and the page. It also says
 * what a Battle.net sign-in came back with, whichever page the player returns to.
 */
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
import { Screen } from "@/components/core/Loading/index";
import { PhoneBar } from "@/components/core/PhoneBar/index";
import { ReachLine } from "@/components/core/ReachLine/index";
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
      {/* one line under the top bar at a time: a player the bot cannot reach is told that first */}
      <ReachLine
        otherwise={
          needsVerifyLine(home, character.firstName, character.verified) && (
            <VerifyLine />
          )
        }
      />
      <Screen />
      <PhoneBar />
    </div>
  );
}

export default Shell;
