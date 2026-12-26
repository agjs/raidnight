import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { GameIcon } from "@/components/core/GameIcon/GameIcon";
import {
  iconNameOf,
  iconSource,
  itemKindOf
} from "@/components/core/GameIcon/GameIcon.utils";
import { ItemKindIcon } from "@/components/core/GameIcon/ItemKindIcon";

test("takes the name out of a plain name or a host address", () => {
  expect(iconNameOf("inv_sword_04")).toBe("inv_sword_04");
  expect(
    iconNameOf("https://wow.zamimg.com/images/wow/icons/medium/INV_Helmet.JPG")
  ).toBe("inv_helmet");
});

test("rejects names with anything but letters, digits and underscores", () => {
  expect(iconNameOf("")).toBeNull();
  expect(iconNameOf(null)).toBeNull();
  expect(iconNameOf("bad name!")).toBeNull();
});

test("asks only the game's own host, and gives up after it", () => {
  expect(iconSource("x", 0)).toBe(
    "https://render.worldofwarcraft.com/forever-eu/icons/56/x.jpg"
  );
  expect(iconSource("x", 1)).toBeNull();
  expect(iconSource("x", 2)).toBeNull();
});

test("gives the item's kind from its type or slot words", () => {
  expect(itemKindOf("Two-Hand Sword", "main hand")).toBe("weapon");
  expect(itemKindOf("Plate", "chest")).toBe("armour");
  expect(itemKindOf("Trinket", "trinket")).toBe("trinket");
  expect(itemKindOf("Potion", null)).toBe("consumable");
  expect(itemKindOf("Recipe", null)).toBe("recipe");
  expect(itemKindOf("Gem", null)).toBe("unknown");
});

test("shows the fallback when there is no usable name", () => {
  expect(
    renderToStaticMarkup(
      <GameIcon icon={null} size={24} fallback={<i>none</i>} />
    )
  ).toBe("<i>none</i>");
});

test("shows the first host's picture at the given size", () => {
  const html = renderToStaticMarkup(
    <GameIcon icon='inv_axe' size={32} className='pic' />
  );

  expect(html).toContain('class="pic"');
  expect(html).toContain('width="32"');
  expect(html).toContain("render.worldofwarcraft.com");
});

test("draws the app's own picture for the kind, without a network request", () => {
  const html = renderToStaticMarkup(<ItemKindIcon kind='armour' size={24} />);

  expect(html).toContain("<svg");
  expect(html).toContain('aria-hidden="true"');
  expect(html).not.toContain("http");
});
