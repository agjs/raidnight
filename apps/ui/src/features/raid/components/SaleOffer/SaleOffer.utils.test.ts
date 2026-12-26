import { describe, expect, test } from "bun:test";

import type { ISale } from "@/lib/loot/loot.types";

import { offerMessage } from "@/features/raid/components/SaleOffer/SaleOffer.utils";

const sale: ISale = {
  id: "s",
  itemId: 1,
  itemName: "Helm",
  price: 500,
  note: null,
  status: "for_sale",
  proposedBy: "Lee",
  yes: 3,
  no: 0,
  voters: 4,
  needed: 3,
  myVote: null,
  canVote: false,
  buyer: null
};

const buyer = { playerId: "p1", name: "Bo" };

describe("offerMessage", () => {
  test("says who bought a sold item", () => {
    expect(offerMessage({ ...sale, status: "sold", buyer }, null)).toBe(
      "Sold to Bo. "
    );
    expect(offerMessage({ ...sale, status: "sold" }, null)).toBe(
      "Sold to a buyer. "
    );
  });

  test("says where an open sale stands", () => {
    expect(offerMessage(sale, "p1")).toBe(
      "The raid voted to sell it. The buyer gets a spot in the raid. "
    );
    expect(offerMessage({ ...sale, buyer }, "p1")).toBe(
      "You are buying it and have a spot in the raid. "
    );
    expect(offerMessage({ ...sale, buyer }, "p2")).toBe(
      "Bo is buying it and joins the raid. "
    );
  });
});
