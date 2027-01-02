import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { JoinRequestsView } from "@/features/lead/components/JoinRequests/JoinRequests";
import type { IJoinRequestsView } from "@/features/lead/components/JoinRequests/JoinRequests.types";
import {
  acceptedMessage,
  charactersLineOf,
  declinedMessage,
  headlineOf,
  nameLineOf,
  offerLineOf
} from "@/features/lead/components/JoinRequests/JoinRequests.utils";

const VIEW: IJoinRequestsView = {
  headline: "2 people ask to join",
  isPending: false,
  rows: [
    {
      id: "r1",
      nameLine: "Ana (Anna)",
      charactersLine: "Ana, Holy Paladin",
      offerLine: "Applies with Ana · Healer",
      message: {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [{ type: "text", text: "<b>Hi</b>" }]
          }
        ]
      },
      onDecline: () => undefined,
      onAccept: () => undefined
    }
  ]
};

describe("JoinRequests utils", () => {
  test("the headline uses the singular for one person", () => {
    expect(headlineOf(1)).toBe("1 person asks to join");
    expect(headlineOf(3)).toBe("3 people ask to join");
  });

  test("the real name goes in brackets only when there is one", () => {
    expect(nameLineOf("Ana", "Anna")).toBe("Ana (Anna)");
    expect(nameLineOf("Ana", null)).toBe("Ana");
    expect(nameLineOf("Ana", "")).toBe("Ana");
  });

  test("a person with no character says so", () => {
    expect(charactersLineOf([])).toBe("No character yet");
  });

  test("the offer lists what the person filled in, in the order of the week", () => {
    const characters = [
      { id: "c1", firstName: "Ana", cls: "Paladin" as const, spec: "holy" }
    ];

    expect(
      offerLineOf({
        characters,
        characterId: "c1",
        groups: ["healer", "tank"],
        weekdays: [6, 0]
      })
    ).toBe("Applies with Ana · Healer, Tank · Mon, Sun");
    expect(
      offerLineOf({ characters, characterId: null, groups: [], weekdays: [] })
    ).toBeNull();
  });

  test("the toasts name the person", () => {
    expect(declinedMessage("Ana")).toBe("Ana was declined.");
    expect(acceptedMessage("Ana")).toBe("Ana is in.");
  });
});

describe("JoinRequestsView", () => {
  test("renders nothing when there is no view", () => {
    expect(renderToStaticMarkup(<JoinRequestsView view={null} />)).toBe("");
  });

  test("shows the headline, the characters and the message as text, never as HTML", () => {
    const html = renderToStaticMarkup(<JoinRequestsView view={VIEW} />);

    expect(html).toContain("2 people ask to join");
    expect(html).toContain("Ana, Holy Paladin");
    expect(html).toContain("&lt;b&gt;Hi&lt;/b&gt;");
    expect(html).toContain("Accept");
  });
});
