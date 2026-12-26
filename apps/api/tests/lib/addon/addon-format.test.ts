import { describe, expect, test } from "bun:test";
import { deflateRawSync, deflateSync, gzipSync } from "node:zlib";
import { pack, unpack } from "../../../src/lib/addon/addon-format";
import { must } from "../../helpers/must";

describe("the envelope", () => {
  test("round-trips, with unicode", () => {
    const value = { v: 1, name: "Zoë Åkerlund", list: [1, 2, 3] };
    const text = pack(value);

    expect(text.startsWith("RN1:")).toBe(true);
    expect(unpack(text)).toEqual({ ok: true, value });
  });

  test("ignores spaces and line breaks added by copying", () => {
    const text = pack({ a: 1 });

    expect(unpack(`  ${text.slice(0, 10)}\n${text.slice(10)} \r\n`)).toEqual({
      ok: true,
      value: { a: 1 },
    });
  });

  test("refuses damaged, cut, foreign, newer, empty and oversized text with a sentence", () => {
    const text = pack({ a: "hello there" });

    const error = (t: string) => {
      const r = unpack(t);

      return r.ok ? "" : r.error;
    };

    expect(error(text.slice(0, -4))).toContain("incomplete or damaged");
    const at = text.length - 10;
    const swapped =
      text.slice(0, at) + (text[at] === "A" ? "B" : "A") + text.slice(at + 1);

    expect(error(swapped)).toContain("incomplete or damaged");
    expect(error("hello")).toContain("not text from the addon");
    expect(error("RN2:00000001:AAAA")).toContain("newer");
    expect(error("   ")).toContain("nothing to read");
    expect(error("A".repeat(400_001))).toContain("too long");
  });

  test("refuses bytes that are not JSON", () => {
    const bytes = Buffer.from("not json");
    let a = 1;
    let b = 0;

    for (const x of bytes) {
      a = (a + x) % 65521;
      b = (b + a) % 65521;
    }

    const sum =
      b.toString(16).padStart(4, "0") + a.toString(16).padStart(4, "0");

    expect(unpack(`RN1:${sum}:${bytes.toString("base64")}`)).toEqual({
      ok: false,
      error: "The text could not be read.",
    });
  });
});

describe("the deflated envelope", () => {
  const value = { v: 1, kind: "report", text: "Zoë ".repeat(200) };
  const json = Buffer.from(JSON.stringify(value));
  const sum = must(pack(value).split(":")[1], "the checksum");
  const packed = (bytes: Uint8Array) =>
    `RNZ1:${sum}:${Buffer.from(bytes).toString("base64")}`;

  test("reads raw deflate, zlib and gzip, whichever the game writes", () => {
    for (const deflated of [
      deflateRawSync(json),
      deflateSync(json),
      gzipSync(json),
    ]) {
      expect(unpack(packed(deflated))).toEqual({ ok: true, value });
    }
  });

  test("refuses text that does not inflate, inflates to something else, or to far too much", () => {
    expect(unpack(packed(Buffer.from("not deflate at all")))).toMatchObject({
      ok: false,
    });
    expect(unpack(packed(deflateRawSync(Buffer.from("{}"))))).toMatchObject({
      ok: false,
    });
    const huge = deflateRawSync(Buffer.alloc(3_000_000, 0x20));

    expect(huge.length).toBeLessThan(10_000);
    expect(unpack(packed(huge))).toEqual({
      ok: false,
      error: "The text is incomplete or damaged. Copy all of it again.",
    });
  });
});
