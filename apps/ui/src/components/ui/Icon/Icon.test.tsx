import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Icon, RoleIcon } from "@/components/ui/Icon/Icon";
import { ICON_PATHS } from "@/components/ui/Icon/Icon.constants";
import type { IRoleIconProps } from "@/components/ui/Icon/Icon.types";
import { roleIconName } from "@/components/ui/Icon/Icon.utils";

test("every icon name has path data", () => {
  for (const path of Object.values(ICON_PATHS)) {
    expect(path.length).toBeGreaterThan(0);
  }
});

test("renders the named icon as a hidden line svg", () => {
  const html = renderToStaticMarkup(<Icon name='close' />);

  expect(html).toContain('class="ico flex-none size-4"');
  expect(html).toContain('aria-hidden="true"');
  expect(html).toContain(ICON_PATHS.close);
});

test("an icon takes its size, tone, turn and weight from its props, and is 16 pixels otherwise", () => {
  const sized = renderToStaticMarkup(<Icon name='close' size={20} />);
  const coloured = renderToStaticMarkup(<Icon name='close' tone='brass' />);
  const turned = renderToStaticMarkup(
    <Icon name='chevron' size={15} turn='back' />
  );
  const badge = renderToStaticMarkup(
    <Icon name='tick' size='62%' filled bold />
  );

  expect(sized).toContain('class="ico flex-none size-5"');
  expect(coloured).toContain('class="ico flex-none size-4 text-brass"');
  expect(turned).toContain('class="ico flex-none size-[15px] rotate-180"');
  expect(badge).toContain(
    'class="ico flex-none size-[62%] fill-current stroke-3"'
  );
});

test("each raid role has its own icon", () => {
  expect(roleIconName("tank")).toBe("tank");
  expect(roleIconName("healer")).toBe("healer");
  expect(roleIconName("melee")).toBe("melee");
  expect(roleIconName("ranged")).toBe("ranged");
});

test("RoleIcon draws the icon of its role", () => {
  const props: IRoleIconProps = { role: "healer" };

  expect(renderToStaticMarkup(<RoleIcon {...props} />)).toContain(
    ICON_PATHS.healer
  );
});
