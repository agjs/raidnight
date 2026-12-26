import { describe, expect, test } from "bun:test";

import type { ISale } from "@/lib/loot/loot.types";

import {
  goldText,
  saleStateText,
  saleTotal
} from "@/features/raid/components/SalesSummary/SalesSummary.utils";

const sale: ISale = {
  id: "s",
  itemId: 1,
  itemName: "Helm",
  price: 500,
  note: null,
  status: "for_sale",
  proposedBy: "Lee",
  yes: 2,
  no: 0,
  voters: 8,
  needed: 5,
  myVote: null,
  canVote: true,
  buyer: null
};

const buyer = { playerId: "p", name: "Bo" };

describe("saleStateText", () => {
  test("words each state", () => {
    expect(saleStateText({ ...sale, status: "voting" })).toBe(
      "Vote open: 2 yes, 5 needed of 8 players"
    );
    expect(saleStateText({ ...sale, status: "sold", buyer })).toBe(
      "Sold to Bo"
    );
    expect(saleStateText({ ...sale, status: "sold" })).toBe("Sold to a buyer");
    expect(saleStateText({ ...sale, buyer })).toBe("Bo is buying");
    expect(saleStateText(sale)).toBe("Looking for a buyer");
  });
});

describe("goldText", () => {
  test("groups thousands", () => {
    expect(goldText(12500)).toBe("12,500");
  });
});

describe("saleTotal", () => {
  test("adds prices of sales past their vote", () => {
    expect(
      saleTotal([
        sale,
        { ...sale, status: "sold", price: 100 },
        { ...sale, status: "voting", price: 999 }
      ])
    ).toBe(600);
    expect(saleTotal([])).toBe(0);
  });
});
