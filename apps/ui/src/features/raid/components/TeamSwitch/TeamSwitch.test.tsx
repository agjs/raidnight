import { MemoryRouter } from "react-router-dom";

import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { TeamSwitch } from "@/features/raid/components/TeamSwitch/TeamSwitch";

const pressed = (isBoth: boolean) =>
  /aria-pressed="true"[^>]*>(?:<svg.*?<\/svg>)?([^<]*)/.exec(
    renderToStaticMarkup(
      <MemoryRouter>
        <TeamSwitch
          teams={{
            letter: "B",
            a: "r1",
            b: "r2",
            inOther: false,
            atOnce: true
          }}
          isBoth={isBoth}
          keepsLoot={false}
        />
      </MemoryRouter>
    )
  )?.[1];

test("marks the team whose page is open, or both", () => {
  expect(pressed(false)).toBe("Team B");
  expect(pressed(true)).toBe("Both teams");
});
