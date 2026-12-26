import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { StartRaidButtonView } from "@/components/core/StartRaidButton/StartRaidButton";
import { canStartRaid } from "@/components/core/StartRaidButton/StartRaidButton.utils";

const LEADER = { signedIn: true, isLeader: true };

describe("canStartRaid", () => {
  test("lets a signed-in leader start a raid", () => {
    expect(canStartRaid(LEADER)).toBe(true);
  });

  test("hides the button from a signed-in player who is not a leader", () => {
    expect(canStartRaid({ signedIn: true, isLeader: false })).toBe(false);
  });

  test("hides the button from someone who is not signed in", () => {
    expect(canStartRaid({ signedIn: false, isLeader: true })).toBe(false);
  });

  test("hides the button before the session has loaded", () => {
    expect(canStartRaid(undefined)).toBe(false);
  });
});

describe("StartRaidButton defaults", () => {
  test("uses the small button style unless told otherwise", () => {
    const noop = (): void => undefined;
    const html = renderToStaticMarkup(
      <StartRaidButtonView
        view={{
          isVisible: true,
          isStarting: false,
          onOpen: noop,
          onClose: noop,
          onStarted: noop
        }}
        variant='primary'
        size='small'
      />
    );

    expect(html).toContain("min-h-8");
  });
});
