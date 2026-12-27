import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Button, LinkButton } from "@/components/ui/Button/Button";
import { buttonVariants } from "@/components/ui/Button/Button.constants";

describe("Button", () => {
  test("a button at rest is not busy, not disabled and has no spinner", () => {
    const html = renderToStaticMarkup(<Button>Save</Button>);

    expect(html).not.toContain("aria-busy=");
    expect(html).not.toContain('disabled=""');
    expect(html).not.toContain("<svg");
    expect(html).not.toContain("pointer-events-none");
    expect(html).toContain(">Save</button>");
  });

  test("a disabled button stays disabled, and is not busy", () => {
    const html = renderToStaticMarkup(<Button disabled>Save</Button>);

    expect(html).toContain('disabled=""');
    expect(html).not.toContain("aria-busy=");
  });

  test("it keeps what it was given: its type and its pressed state", () => {
    const html = renderToStaticMarkup(
      <Button type='submit' on>
        Save
      </Button>
    );

    expect(html).toContain('type="submit"');
    expect(html).toContain('aria-pressed="true"');
  });
});

describe("the busy look", () => {
  test("takes no pointer, hides the icon the spinner stands in for, and keeps the variant's disabled look", () => {
    const busy = buttonVariants({ variant: "primary", busy: true });

    expect(busy).toContain("pointer-events-none");
    expect(busy).toContain("cursor-default");
    expect(busy).toContain("[&>.spinner+svg]:hidden");
    expect(busy).toContain("disabled:bg-card");
    expect(busy).toContain("disabled:opacity-40");
    expect(busy).not.toContain("opacity-70");
  });

  test("a button with no icon keeps its label in place, unseen, under the spinner", () => {
    const busy = buttonVariants({ busy: true });

    expect(busy).toContain(
      "not-has-[>.spinner+svg]:[-webkit-text-fill-color:transparent]"
    );
    expect(busy).toContain("not-has-[>.spinner+svg]:[&>.spinner]:absolute");
  });
});

describe("LinkButton", () => {
  test("a link at rest is a plain link", () => {
    const html = renderToStaticMarkup(
      <LinkButton href='/api/auth/discord/login'>Sign in</LinkButton>
    );

    expect(html).toContain('href="/api/auth/discord/login"');
    expect(html).not.toContain("aria-busy=");
    expect(html).not.toContain("pointer-events-none");
  });
});
