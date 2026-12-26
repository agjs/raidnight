import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Button, LinkButton } from "@/components/ui/Button/Button";

describe("Button", () => {
  test("a button at rest is not busy, not disabled and has no spinner", () => {
    const html = renderToStaticMarkup(<Button>Save</Button>);

    expect(html).not.toContain("aria-busy=");
    expect(html).not.toContain('disabled=""');
    expect(html).not.toContain("<svg");
    expect(html).toContain(">Save</button>");
  });

  test("a loading button is busy, takes no press, and shows the spinner before its kept label", () => {
    const html = renderToStaticMarkup(<Button loading>Save</Button>);

    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('disabled=""');
    expect(html).toMatch(/<svg class="spinner [^"]*"/);
    expect(html).toContain("</svg>Save</button>");
  });

  test("the spinner comes before the button's own icon, whose place it takes", () => {
    const html = renderToStaticMarkup(
      <Button loading>
        <svg className='ico' />
        Save
      </Button>
    );

    expect(html).toMatch(
      /<svg class="spinner [^>]*>.*<\/svg><svg class="ico">/
    );
    expect(html).toContain("[&amp;&gt;.spinner+svg]:hidden");
  });

  test("the spinner is as large as the icon it stands in for", () => {
    expect(renderToStaticMarkup(<Button loading>Save</Button>)).toMatch(
      /class="spinner [^"]* size-\[15px\]"/
    );
    expect(
      renderToStaticMarkup(
        <Button variant='bnet' loading>
          Verify
        </Button>
      )
    ).toMatch(/class="spinner [^"]* size-4"/);
    expect(
      renderToStaticMarkup(
        <Button size='hero' loading>
          Bring it
        </Button>
      )
    ).toMatch(/class="spinner [^"]* size-\[26px\]"/);
  });

  test("a disabled button stays disabled, and is not busy", () => {
    const html = renderToStaticMarkup(<Button disabled>Save</Button>);

    expect(html).toContain('disabled=""');
    expect(html).not.toContain("aria-busy=");
  });

  test("loading keeps what the button was given: its type and its pressed state", () => {
    const html = renderToStaticMarkup(
      <Button type='submit' on loading>
        Save
      </Button>
    );

    expect(html).toContain('type="submit"');
    expect(html).toContain('aria-pressed="true"');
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

  test("a link being opened is busy, shows the spinner and takes no pointer", () => {
    const html = renderToStaticMarkup(
      <LinkButton href='/api/auth/discord/login' loading>
        Opening Discord…
      </LinkButton>
    );

    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('aria-disabled="true"');
    expect(html).toContain("pointer-events-none");
    expect(html).toMatch(/<svg class="spinner [^"]*"/);
    expect(html).toContain("Opening Discord…</a>");
  });
});
