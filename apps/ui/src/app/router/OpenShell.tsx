import { useSession } from "@/lib/session/Session.queries";

import { BareShell } from "@/components/core/BareShell/BareShell";
import { OuterShell } from "@/components/core/OuterShell/OuterShell";

/**
 * The frame of a page that is open to everyone: a signed-in player keeps their menu, a visitor gets the logo alone.
 */
export function OpenShell() {
  const { data: session } = useSession();

  if (!session) {
    return null;
  }

  return session.signedIn ? <OuterShell /> : <BareShell />;
}
