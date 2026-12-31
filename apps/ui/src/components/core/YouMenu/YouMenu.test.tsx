import { expect, test } from "bun:test";

import {
  YOU_MENU_COPY,
  YOU_MENU_PATHS
} from "@/components/core/YouMenu/YouMenu.constants";

test("Rules and Settings are reached from the player's page on a phone", () => {
  expect(YOU_MENU_COPY.rules).toBe("Rules");
  expect(YOU_MENU_PATHS.rules).toBe("/lead/rules");
  expect(YOU_MENU_PATHS.settings).toBe("/settings");
});
