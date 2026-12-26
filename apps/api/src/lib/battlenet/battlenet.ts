import { requireAt } from "../collections/require";
import { FACTIONS, PROFILE_LINK_KEYS } from "./battlenet.constants";
import {
  type IAccountCharacter,
  type IAccountCharacters,
} from "./battlenet.types";

interface ICharacterNode {
  name: string;
  node: object;
}

function isObject(value: unknown): value is object {
  return typeof value === "object" && value !== null;
}

// Reads a key of an untyped payload; anything missing is undefined, as it is for an absent field.
function fieldOf(value: object, key: string): unknown {
  return Reflect.get(value, key);
}

function unique(values: string[]): string[] {
  return [...new Set(values)];
}

// Every entry that sits under a "characters" key and carries a name, in the order the answer gives them.
function characterNodesOf(body: unknown): ICharacterNode[] {
  const found: ICharacterNode[] = [];

  const visit = (value: unknown, underCharacters: boolean): void => {
    if (Array.isArray(value)) {
      for (const item of value) {
        visit(item, underCharacters);
      }

      return;
    }

    if (!isObject(value)) {
      return;
    }

    const name = fieldOf(value, "name");

    if (underCharacters && typeof name === "string") {
      found.push({ name, node: value });
    }

    for (const [key, child] of Object.entries(value)) {
      visit(child, key === "characters");
    }
  };

  visit(body, false);

  return found;
}

// ".../profile/wow/character/primal-fury?namespace=…" gives "primal-fury". Null for a link with a realm in it.
function slugFrom(href: string): string | null {
  const match = /\/character\/([^/?#]+)(?:[?#]|$)/.exec(href);

  if (match === null) {
    return null;
  }

  const slug = decodeURIComponent(
    requireAt(match, 1, "the slug")
  ).toLowerCase();

  return slug.includes("-") ? slug : null;
}

function slugOfLink(link: unknown): string | null {
  const href = isObject(link) ? fieldOf(link, "href") : undefined;

  return typeof href === "string" ? slugFrom(href) : null;
}

function profileSlugsOf(node: object): string[] {
  return PROFILE_LINK_KEYS.flatMap((key) => {
    const slug = slugOfLink(fieldOf(node, key));

    return slug === null ? [] : [slug];
  });
}

function accountIdOf(body: unknown): string | null {
  if (!isObject(body)) {
    return null;
  }

  const id = fieldOf(body, "id");

  return typeof id === "number" || typeof id === "string" ? String(id) : null;
}

export function readAccount(body: unknown): IAccountCharacters {
  const characters = characterNodesOf(body);

  return {
    accountId: accountIdOf(body),
    slugs: unique(characters.flatMap(({ node }) => profileSlugsOf(node))),
    names: unique(characters.map(({ name }) => name.toLowerCase())),
  };
}

const titled = (word: string) =>
  word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();

// "primal-fury" gives "Fury"; a slug with nothing after its first part gives no surname.
function surnameFromSlug(slug: string): string | null {
  const surname = slug
    .split("-")
    .slice(1)
    .map((word) => titled(word))
    .join("-");

  return surname === "" ? null : surname;
}

function surnameOf(node: object): string | null {
  return (
    profileSlugsOf(node)
      .map((slug) => surnameFromSlug(slug))
      .find((surname) => surname !== null) ?? null
  );
}

const nameOf = (value: unknown): string | null => {
  if (typeof value === "string") {
    return value;
  }

  if (isObject(value)) {
    const name = fieldOf(value, "name");

    return typeof name === "string" ? name : null;
  }

  return null;
};

function factionOf(value: unknown): string | null {
  const faction = nameOf(value);

  return FACTIONS.some((known) => known === faction) ? faction : null;
}

function characterOf({ name, node }: ICharacterNode): IAccountCharacter {
  const level = fieldOf(node, "level");

  return {
    firstName: name,
    surname: surnameOf(node),
    cls: nameOf(fieldOf(node, "playable_class")),
    faction: factionOf(fieldOf(node, "faction")),
    level: typeof level === "number" ? level : null,
  };
}

/** The characters on the account, highest level first. The surname comes from the profile link's slug. */
export function readCharacters(body: unknown): IAccountCharacter[] {
  return characterNodesOf(body)
    .map(characterOf)
    .sort((left, right) => (right.level ?? 0) - (left.level ?? 0));
}

/** Whether the account holds this character. By slug when the answer had slugs, by first name otherwise. */
export function holds(
  account: IAccountCharacters,
  firstName: string,
  surname: string
): boolean {
  const slug = `${firstName.trim()}-${surname.trim()}`.toLowerCase();

  return account.slugs.length > 0
    ? account.slugs.includes(slug)
    : account.names.includes(firstName.trim().toLowerCase());
}
