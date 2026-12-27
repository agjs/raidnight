import { MemoryRouter } from "react-router-dom";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { HowItWorksView } from "@/features/how-it-works/components/HowItWorks/HowItWorks";
import {
  COPY,
  FACTS,
  MOMENTS
} from "@/features/how-it-works/components/HowItWorks/HowItWorks.constants";
import {
  nextStepOf,
  threadOf
} from "@/features/how-it-works/components/HowItWorks/HowItWorks.utils";

function render(signedIn: boolean): string {
  return renderToStaticMarkup(
    <MemoryRouter>
      <HowItWorksView
        view={{
          entries: threadOf(MOMENTS),
          facts: FACTS,
          next: nextStepOf(signedIn)
        }}
      />
    </MemoryRouter>
  );
}

function words(text: string): number {
  return text.split(/\s+/).filter((word) => word !== "").length;
}

describe("the copy", () => {
  test("is short enough to take in within half a minute", () => {
    const body = [
      COPY.lead,
      COPY.signInNote,
      ...MOMENTS.flatMap((moment) => [moment.title, moment.text]),
      ...FACTS.map((fact) => fact.text)
    ];

    expect(words(body.join(" "))).toBeLessThanOrEqual(120);
  });

  test("a week is seven moments, most of them in Discord", () => {
    expect(MOMENTS.length).toBe(7);
    expect(MOMENTS.filter((moment) => moment.where === "discord").length).toBe(
      4
    );
  });

  test("every heading and every sentence is short enough for one line on a phone", () => {
    for (const moment of MOMENTS) {
      expect(moment.title.length).toBeLessThanOrEqual(24);
      expect(moment.text.length).toBeLessThanOrEqual(36);
    }

    expect(COPY.lead.length).toBeLessThanOrEqual(40);
  });

  test("a message from the bot is two lines with one phrase in bold", () => {
    for (const moment of MOMENTS) {
      if (moment.visual.kind === "message") {
        expect(moment.visual.lines.length).toBe(2);
        expect(
          moment.visual.lines.flat().filter((part) => part.strong).length
        ).toBe(1);
      }
    }
  });
});

describe("HowItWorksView", () => {
  const html = render(false);

  test("opens with the painted heading and the one line", () => {
    expect(html).toContain('src="/setup-how.jpg"');
    expect(html).toContain(`>${COPY.title}</h1>`);
    expect(html).toContain(COPY.lead);
  });

  test("is one conversation in Discord: its bar, a line for each day, the four messages", () => {
    expect(html).toContain(COPY.channel);

    for (const day of ["Monday", "Thursday", "Saturday", "Sunday"]) {
      expect(html).toContain(`>${day}</span>`);
    }

    expect(html.match(/Example of a Discord message/g)?.length).toBe(4);
    expect(html).toContain(">08:00</span>");
  });

  test("shows three messages answered, and no button can be pressed", () => {
    expect(html.match(/"inline-flex opacity-40"/g)?.length).toBe(3);
    expect(html).not.toContain("<button");
  });

  test("tells the three things done on the site as notes, each with its painting", () => {
    expect(html.match(new RegExp(COPY.onSite, "g"))?.length).toBe(3);
    expect(html).toContain('src="/step-1.jpg"');
    expect(html).toContain('src="/bot-reserves.jpg"');
    expect(html.indexOf("Join your community")).toBeLessThan(
      html.indexOf("Monday")
    );
  });

  test("shows the bot's own words and button labels", () => {
    expect(html).toContain("<b>The Barrow Deeps</b>");
    expect(html).toContain("Can&#x27;t make it");
    expect(html).toContain("Take the spot");
  });

  test("ends with the three things that are good to know", () => {
    for (const fact of FACTS) {
      expect(html).toContain(fact.text.replaceAll("'", "&#x27;"));
    }
  });

  test("a visitor is offered the sign-in", () => {
    expect(html).toContain('href="/signin"');
    expect(html).toContain(COPY.signIn);
    expect(html).not.toContain(COPY.openRaids);
  });

  test("a player is offered their raids", () => {
    const player = render(true);

    expect(player).toContain(COPY.openRaids);
    expect(player).toContain('href="/"');
    expect(player).not.toContain('href="/signin"');
  });
});
