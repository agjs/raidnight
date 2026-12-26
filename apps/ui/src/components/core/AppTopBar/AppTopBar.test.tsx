import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { SECTIONS } from "@/components/core/AppShell/AppShell.constants";
import { HudTab } from "@/components/core/AppTopBar/AppTopBar";

test("outside a community a tab is a page link to its address", () => {
  const section = SECTIONS[0];
  const markup = renderToStaticMarkup(
    <HudTab
      to={section.to}
      label={section.label}
      icon={section.icon}
      inside={false}
      href='/c/raid-night/calendar'
    />
  );

  expect(markup).toContain('href="/c/raid-night/calendar"');
  expect(markup).toContain(section.label);
});
