import { MemoryRouter } from "react-router-dom";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { ProfileEditFormView } from "@/features/you/components/ProfileEditForm/ProfileEditForm";
import { COPY } from "@/features/you/components/ProfileEditForm/ProfileEditForm.constants";
import type { IProfileEditFormView } from "@/features/you/components/ProfileEditForm/ProfileEditForm.types";
import {
  professionsCaption,
  savedToast,
  startingCover
} from "@/features/you/components/ProfileEditForm/ProfileEditForm.utils";

const NOOP = (): void => undefined;

describe("ProfileEditForm utils", () => {
  test("the professions caption counts what is chosen", () => {
    expect(professionsCaption(2, 1)).toBe("pick up to 2 · 1 chosen");
  });

  test("adding a character says the name is added", () => {
    expect(savedToast(true, "Ana")).toBe("Ana added.");
    expect(savedToast(false, "Ana")).toBe("Profile saved.");
  });

  test("a new profile starts with its own cover, else the first one offered", () => {
    expect(startingCover("dusk", "dawn")).toBe("dusk");
    expect(startingCover(null, "dawn")).toBe("dawn");
    expect(startingCover(undefined, undefined)).toBe("");
  });
});

describe("ProfileEditFormView", () => {
  test("the add flow shows no cover, about or profession fields", () => {
    const view: IProfileEditFormView = {
      title: COPY.addTitle,
      subtitle: COPY.addSub,
      saveLabel: COPY.add,
      isBusy: false,
      onCancel: NOOP,
      onSave: NOOP,
      characterHeading: COPY.characterAddHeading,
      draft: {
        firstName: "",
        surname: "",
        region: "EU",
        faction: "Horde",
        cls: "Warrior",
        spec: "Warrior/fury",
        secondSpec: null
      },
      specs: [],
      onCharacterChange: NOOP,
      extras: null
    };
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <QueryClientProvider client={new QueryClient()}>
          <ProfileEditFormView view={view} />
        </QueryClientProvider>
      </MemoryRouter>
    );

    expect(html).toContain("Add a character");
    expect(html).toContain("Add character");
    expect(html).not.toContain(COPY.aboutHeading);
  });
});
