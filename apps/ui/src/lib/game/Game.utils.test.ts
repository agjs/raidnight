import { describe, expect, test } from "bun:test";

import { classOf, factionOf, regionOf, specIdOf } from "@/lib/game/Game.utils";

describe("server words", () => {
  test("classOf capitalises the server's class", () => {
    expect(classOf("druid")).toBe("Druid");
    expect(() => classOf("bard")).toThrow("unknown class Bard");
  });

  test("specIdOf joins the lower-case class and the spec", () => {
    expect(specIdOf("Warrior", "fury")).toBe("warrior/fury");
  });

  test("regionOf and factionOf refuse unknown words", () => {
    expect(regionOf("KR")).toBe("KR");
    expect(factionOf("Alliance")).toBe("Alliance");
    expect(() => regionOf("CN")).toThrow("unknown region CN");
    expect(() => factionOf("Neutral")).toThrow("unknown faction Neutral");
  });
});
