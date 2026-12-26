import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { HowStepView } from "@/features/setup/components/HowStep/HowStep";
import { COPY } from "@/features/setup/components/HowStep/HowStep.constants";
import type { IHowStepView } from "@/features/setup/components/HowStep/HowStep.types";
import {
  roleLabel,
  usualDayLines
} from "@/features/setup/components/HowStep/HowStep.utils";

const VIEW: IHowStepView = {
  firstDay: "Wednesday",
  dayLines: [{ day: "Wednesday", range: "20:00 to 23:00" }],
  hasDayLines: true,
  placesTold: COPY.dayBefore,
  roleLabel: "Tank",
  youName: "Ana",
  youClass: "Warrior",
  youRole: "tank",
  youLine: "Warrior · Protection · EU · Horde",
  commands: [{ command: "/raids", text: "planned raids and where you stand" }]
};

describe("roleLabel", () => {
  test("names each raid role for the player", () => {
    expect(roleLabel("tank")).toBe("Tank");
    expect(roleLabel("healer")).toBe("Healer");
    expect(roleLabel("melee")).toBe("Damage");
    expect(roleLabel("ranged")).toBe("Damage");
  });
});

describe("usualDayLines", () => {
  test("no usual times gives no lines", () => {
    expect(usualDayLines([])).toEqual([]);
  });
});

describe("HowStepView", () => {
  test("shows the weekly check with the usual day and hours", () => {
    const html = renderToStaticMarkup(<HowStepView view={VIEW} />);

    expect(html).toContain("<b>Wednesday</b> 20:00 to 23:00");
    expect(html).toContain(COPY.weeklyQuestion);
  });

  test("names the character on the page", () => {
    const html = renderToStaticMarkup(<HowStepView view={VIEW} />);

    expect(html).toContain("Warrior · Protection · EU · Horde");
    expect(html).toContain("/raids");
  });
});
