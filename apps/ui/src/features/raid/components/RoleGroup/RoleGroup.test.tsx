import type { ReactNode } from "react";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import type { ILineUpEdit } from "@/features/raid/components/LineUp/LineUpEdit.types";
import RoleGroup from "@/features/raid/components/RoleGroup/RoleGroup";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const noop = () => undefined;

const EDIT: ILineUpEdit = {
  active: true,
  raidId: "r-1",
  bossIndex: 0,
  bossName: "Chillhowl",
  role: "leader",
  menu: null,
  setMenu: noop,
  swapFrom: null,
  setSwapFrom: noop,
  later: false,
  setLater: noop,
  pick: noop,
  drag: null,
  setDrag: noop,
  over: null,
  setOver: noop,
  drop: noop,
  onAssign: noop
};

describe("RoleGroup", () => {
  test("fills the places nobody has with open ones", () => {
    const html = renderToStaticMarkup(
      <RoleGroup
        group='tank'
        label='Tanks'
        openRole='tank'
        need={2}
        members={[]}
        edit={null}
        onProfile={noop}
      />
    ).replaceAll("<!-- -->", "");

    expect(html).toContain("<h3>Tanks · 0 of 2</h3>");
    expect(html.match(/<span>Open<\/span>/g)).toHaveLength(2);
  });

  test("a role with nothing open says only how many play it: the need is a suggestion, not a limit", () => {
    const html = renderToStaticMarkup(
      <RoleGroup
        group='tank'
        label='Tanks'
        openRole='tank'
        need={0}
        members={[]}
        edit={null}
        onProfile={noop}
      />
    ).replaceAll("<!-- -->", "");

    expect(html).toContain("<h3>Tanks · 0</h3>");
  });

  test("a leader's open places are buttons that sign a player up; a helper's are not", () => {
    const group = (edit: ILineUpEdit) =>
      renderToStaticMarkup(
        <RoleGroup
          group='healer'
          label='Healers'
          openRole='healer'
          need={2}
          members={[]}
          edit={edit}
          onProfile={noop}
        />
      );

    expect(
      group(EDIT).match(
        /<button type="button" aria-label="Sign up a player as healer">/g
      )
    ).toHaveLength(2);
    expect(group({ ...EDIT, role: "helper" })).not.toContain("<button");
  });
});
