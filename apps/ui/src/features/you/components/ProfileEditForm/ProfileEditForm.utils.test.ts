import { describe, expect, test } from "bun:test";

import {
  coverSrc,
  professionsCaption,
  savedToast,
  startingCover
} from "@/features/you/components/ProfileEditForm/ProfileEditForm.utils";

describe("professionsCaption", () => {
  test("shows the limit and the count", () => {
    expect(professionsCaption(2, 1)).toBe("pick up to 2 · 1 chosen");
  });
});

describe("savedToast", () => {
  test("names a new character, else says saved", () => {
    expect(savedToast(true, "Bo")).toBe("Bo added.");
    expect(savedToast(false, "Bo")).toBe("Profile saved.");
  });
});

describe("coverSrc", () => {
  test("builds an encoded path", () => {
    expect(coverSrc("dark wood")).toBe("/cover-dark%20wood.jpg");
  });
});

describe("startingCover", () => {
  test("prefers the profile's cover, then the first offered", () => {
    expect(startingCover("a", "b")).toBe("a");
    expect(startingCover(null, "b")).toBe("b");
    expect(startingCover(undefined, undefined)).toBe("");
  });
});
