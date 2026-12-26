import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import SittingOut from "@/features/raid/components/SittingOut/SittingOut";

const noop = () => undefined;

describe("SittingOut", () => {
  test("renders nothing when everyone plays", () => {
    expect(
      renderToStaticMarkup(
        <SittingOut
          players={[]}
          isGroupsView={false}
          edit={null}
          onProfile={noop}
        />
      )
    ).toBe("");
  });
});
