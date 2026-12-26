import type { ReactNode } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import { SaleVote } from "@/features/raid/components/SaleVote/SaleVote";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const noop = () => undefined;

describe("SaleVote", () => {
  it("states the proposal, the count and the player's vote", () => {
    const html = renderToStaticMarkup(
      <QueryClientProvider client={new QueryClient()}>
        <SaleVote
          sale={{
            id: "s1",
            itemId: 7,
            itemName: "Band",
            price: 1500,
            note: "Nobody needs it",
            status: "voting",
            proposedBy: "Mendra",
            yes: 3,
            no: 1,
            voters: 10,
            needed: 6,
            myVote: true,
            canVote: true,
            buyer: null
          }}
          itemName='Band'
          holdable
          votePending={false}
          withdrawPending={false}
          onVoteYes={noop}
          onVoteNo={noop}
          onWithdraw={noop}
        />
      </QueryClientProvider>
    );
    const text = html.replaceAll("<!-- -->", "");

    expect(text).toContain("Vote: sell for 1,500g");
    expect(text).toContain(
      "<b>Mendra</b> proposes selling it. Nobody needs it. <b>3 yes</b>, 1 no. It needs 6 of the raid&#x27;s 10 players."
    );
    expect(text).toContain(' aria-pressed="true"');
    expect(text).toContain("Withdraw the proposal");
  });
});
