import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { SaleLeadActions } from "@/features/raid/components/SaleLeadActions/SaleLeadActions";

const noop = () => undefined;

describe("SaleLeadActions", () => {
  it("offers only taking it off sale until there is a buyer", () => {
    const html = renderToStaticMarkup(
      <SaleLeadActions
        hasBuyer={false}
        soldPending={false}
        withdrawPending={false}
        onClearBuyer={noop}
        onMarkSold={noop}
        onTakeOff={noop}
      />
    );

    expect(html).toContain("Take off sale");
    expect(html).not.toContain("Clear the buyer");
    expect(html).not.toContain("Mark as sold");
  });
});
