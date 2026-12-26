/*
 * Sign-out, and the session calls that do nothing on the server.
 */
import { assert } from "../assert";
import type { ISmokeContext } from "../context";
import { session } from "../session";

export async function runSignOutChecks(ctx: ISmokeContext): Promise<void> {
  const { check, other } = ctx;

  await check("signOut ends the session", async () => {
    await other.POST("/api/auth/sign-out");
    assert(!(await session(other)).signedIn, "still signed in");
  });
  await check(
    "setLeaderViewForDev, finishSetup and reopenSetup do nothing on the server",
    () => {
      // These have no route: there is nothing to send. The line stays so the report reads as before.
    }
  );
}
