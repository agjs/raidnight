import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import PicksLeaderCard from "@/features/raid/components/PicksLeaderCard/PicksLeaderCard";

const noop = () => undefined;

function render(locked: boolean): string {
  return renderToStaticMarkup(
    <PicksLeaderCard
      pickedCount={3}
      playersTotal={10}
      locked={locked}
      started={false}
      onRemind={noop}
      onLock={noop}
      onReopen={noop}
    />
  );
}

describe("PicksLeaderCard", () => {
  test("offers a reminder and the lock while reserves are open", () => {
    const html = render(false);

    expect(html).toContain("width:30%");
    expect(html).toContain("Remind the 7 who haven&#x27;t picked");
    expect(html).toContain("Lock reserves now");
  });

  test("offers only reopening once locked", () => {
    const html = render(true);

    expect(html).toContain("Reopen reserves");
    expect(html).not.toContain("Remind the");
  });
});
