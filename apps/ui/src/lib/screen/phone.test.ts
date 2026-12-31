import { expect, test } from "bun:test";

import { isPhoneNow, isPhoneOnServer, onPhoneChange } from "@/lib/screen/phone";

test("where the width cannot be read the screen is not a phone, and listening does nothing", () => {
  expect(isPhoneOnServer()).toBe(false);
  expect(typeof isPhoneNow()).toBe("boolean");

  const stop = onPhoneChange(() => undefined);

  expect(typeof stop).toBe("function");
  stop();
});
