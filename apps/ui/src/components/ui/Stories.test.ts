import { describe, expect, test } from "bun:test";
import { readdirSync } from "node:fs";
import { join } from "node:path";

const UI_DIR = import.meta.dir;

function primitiveFolders(): string[] {
  return readdirSync(UI_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .toSorted();
}

function hasStory(folder: string): boolean {
  return readdirSync(join(UI_DIR, folder)).includes(`${folder}.stories.tsx`);
}

describe("stories", () => {
  test("every primitive folder has a story file named after it", () => {
    const missing = primitiveFolders().filter((folder) => !hasStory(folder));

    expect(missing).toEqual([]);
  });

  test("there are primitives to check", () => {
    expect(primitiveFolders().length).toBeGreaterThan(20);
  });
});
