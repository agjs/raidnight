import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { JoinRequestsView } from "@/features/lead/components/JoinRequests/JoinRequests";
import type { IJoinRequestsView } from "@/features/lead/components/JoinRequests/JoinRequests.types";
import {
  acceptedMessage,
  charactersLineOf,
  declinedMessage,
  headlineOf,
  messageLineOf,
  nameLineOf
} from "@/features/lead/components/JoinRequests/JoinRequests.utils";

const VIEW: IJoinRequestsView = {
  headline: "2 people ask to join",
  isPending: false,
  rows: [
    {
      id: "r1",
      nameLine: "Ana (Anna)",
      charactersLine: "Ana, Holy Paladin",
      messageLine: '"Hi"',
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

  test("a message is quoted, and no message gives no line", () => {
    expect(messageLineOf("Hi")).toBe('"Hi"');
    expect(messageLineOf(null)).toBeNull();
    expect(messageLineOf("")).toBeNull();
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

  test("shows the headline, the characters and the quoted message", () => {
    const html = renderToStaticMarkup(<JoinRequestsView view={VIEW} />);

    expect(html).toContain("2 people ask to join");
    expect(html).toContain("Ana, Holy Paladin");
    expect(html).toContain("&quot;Hi&quot;");
    expect(html).toContain("Accept");
  });
});
